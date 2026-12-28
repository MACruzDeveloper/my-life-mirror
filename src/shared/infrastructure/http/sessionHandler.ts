import type { ServerResponse } from "node:http";
import type { z } from "zod";
import type { Result } from "#shared/domain/Result.js";
import type { AuthenticatedUser } from "#modules/accounts/domain/AuthProvider.js";
import { type AppContext, getAppContext } from "#shared/infrastructure/container.js";
import { REFRESH_COOKIE, SESSION_COOKIE, readCookie, sessionCookies } from "#shared/infrastructure/cookies.js";
import { logger } from "#shared/infrastructure/logger.js";
import { documentHandler } from "./apiDescription.js";
import type { HttpHandler, HttpRequest } from "./router.js";
import { isBodyTooLarge, isCrossOrigin } from "./requestChecks.js";

/** Un error de dominio (o con su misma forma): `code` decide el estado HTTP. */
interface ErrorWithCode {
  code: string;
  message: string;
  /** RF-43: por qué no se puede compartir; la interfaz lo traduce. */
  reason?: string;
  /** SEC-01: qué requisitos de la contraseña fallan; la interfaz los traduce. */
  rules?: readonly string[];
}

/** Cabeceras de una respuesta; `Set-Cookie` puede llevar varias (las dos cookies de sesión, SEC-05). */
type Headers = Record<string, string | string[]>;

/** Una respuesta a medida, cuando el Result no basta (cabeceras propias, un 409 previo…). */
export class Reply {
  readonly status: number;
  readonly body: unknown;
  readonly headers: Headers;
  /** Indentado: un archivo para descargar y leer (RF-05). */
  readonly pretty: boolean;

  constructor(status: number, body: unknown, headers: Headers = {}, { pretty = false }: { pretty?: boolean } = {}) {
    this.status = status;
    this.body = body;
    this.headers = headers;
    this.pretty = pretty;
  }
}

export const reply = (status: number, body: unknown, headers?: Headers, format?: { pretty?: boolean }) => new Reply(status, body, headers, format);

export type Outcome = Result<unknown, ErrorWithCode> | Reply;

export interface ActionInput<B, Q = undefined> {
  context: AppContext;
  /** Siempre de la sesión verificada en el servidor, nunca del cuerpo. */
  user: AuthenticatedUser;
  body: B;
  /** La query, validada con el esquema `query` de la acción; sin esquema, no hay. */
  query: Q;
  req: HttpRequest;
}

/** Lo que deja pasar un esquema opcional: sin esquema, nada. */
type Parsed<T> = T extends z.ZodTypeAny ? z.infer<T> : undefined;

/** Lo que hace un método del controlador: sus esquemas (si lee cuerpo o query), su estado de éxito y el caso de uso. */
export interface SessionAction {
  readonly schema?: z.ZodTypeAny;
  /** Los parámetros de la URL (`?id=`): un objeto zod con un `.max()` en cada texto. */
  readonly query?: z.ZodTypeAny;
  readonly status: number;
  /** Una línea para la documentación de la API (OpenAPI). */
  readonly summary?: string;
  readonly execute: (input: ActionInput<unknown, unknown>) => Promise<Outcome>;
}

export function action<S extends z.ZodTypeAny | undefined = undefined, Q extends z.ZodTypeAny | undefined = undefined>(definition: {
  schema?: S;
  query?: Q;
  status?: number;
  summary?: string;
  execute: (input: ActionInput<Parsed<S>, Parsed<Q>>) => Promise<Outcome>;
}): SessionAction {
  return { schema: definition.schema, query: definition.query, status: definition.status ?? 200, summary: definition.summary, execute: definition.execute as SessionAction["execute"] };
}

/**
 * Valida la query de la URL con su esquema. `undefined` si no hay esquema; `null` si no encaja.
 * Exportada para `publicReadHandler`.
 */
export function parseQuery(url: string | undefined, schema: z.ZodTypeAny | undefined): unknown {
  if (!schema) return undefined;
  const raw = Object.fromEntries(new URL(url ?? "", "http://localhost").searchParams);
  const parsed = schema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

const METHODS = ["GET", "POST", "PATCH", "DELETE"] as const;
type Method = (typeof METHODS)[number];

/** Exportada también para la documentación de la API. */
export const STATUS_BY_CODE: Record<string, number> = {
  NOT_FOUND: 404,
  CONFLICT: 409,
  CONSENT_REQUIRED: 409,
  FORBIDDEN: 403,
  // 403, no 401: la sesión es válida; lo que falla es la confirmación con la contraseña.
  AUTHENTICATION_ERROR: 403,
  NOT_SHAREABLE: 422,
  SERVICE_UNAVAILABLE: 503,
};

/** Estado y cuerpo de un error de dominio: una sola tabla para todos los controladores. */
export function errorResponse(error: ErrorWithCode): [number, Record<string, unknown>] {
  return [STATUS_BY_CODE[error.code] ?? 400, { error: error.message, code: error.code, ...(error.reason && { reason: error.reason }), ...(error.rules && { rules: error.rules }) }];
}

interface SessionHandlerOptions extends Partial<Record<Method, SessionAction>> {
  /** Para el log de errores inesperados. */
  route: string;
  /** Un intento sin permiso (FORBIDDEN), para el log operativo (OWASP A09). */
  onDenied?: (userId: string) => void;
  /** Para los tests; por defecto, el contexto del proceso. */
  getContext?: () => AppContext;
}

/**
 * Plantilla de los controladores con sesión: método (405), sesión (401), cuerpo
 * y query con zod (400), caso de uso con el usuario de la sesión, y traducción del
 * Result a un estado HTTP con una sola tabla (404, 409, 403, 422…). Un error
 * inesperado es un 500 genérico y queda en el log. Sustituye a la misma
 * secuencia copiada en cada controlador. Además (SEC-03): nada se guarda en
 * caché (son datos de una persona) y una acción que cambia datos pedida desde
 * otra web se rechaza (403).
 */
export function sessionHandler(options: SessionHandlerOptions): HttpHandler {
  const getContext = options.getContext ?? getAppContext;

  function send(res: ServerResponse, status: number, body: unknown, headers: Headers = {}, pretty = false) {
    res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers });
    res.end(pretty ? JSON.stringify(body, null, 2) : JSON.stringify(body));
  }

  const handler: HttpHandler = async (req, res) => {
    try {
      const method = METHODS.find((candidate) => candidate === req.method);
      const handlerAction = method ? options[method] : undefined;
      if (!handlerAction) return send(res, 405, { error: "Método no permitido" });
      if (method !== "GET" && isCrossOrigin(req)) return send(res, 403, { error: "Origen no permitido" });

      const context = getContext();
      // SEC-05: si el token de acceso caducó, se renueva con el de renovación y la respuesta trae las cookies nuevas.
      const session = await context.resumeSession({ token: readCookie(req.headers.cookie, SESSION_COOKIE), refreshToken: readCookie(req.headers.cookie, REFRESH_COOKIE) });
      if (!session.ok) return send(res, 401, { error: "No autenticado", code: "SESSION_EXPIRED" });
      const user = session.value.user;
      const renewed: Headers = session.value.renewed ? { "Set-Cookie": sessionCookies(session.value.renewed) } : {};

      let body: unknown = undefined;
      if (handlerAction.schema && method !== "GET") {
        if (isBodyTooLarge(req.body)) return send(res, 413, { error: "Petición demasiado grande" }, renewed);
        const data = handlerAction.schema.safeParse(req.body);
        if (!data.success) return send(res, 400, { error: "Petición mal formada" }, renewed);
        body = data.data;
      }

      const query = parseQuery(req.url, handlerAction.query);
      if (query === null) return send(res, 400, { error: "Petición mal formada" }, renewed);
      const outcome = await handlerAction.execute({ context, user, body, query, req });
      // Las cabeceras propias de la acción mandan (borrar la cuenta borra las cookies aunque se acabaran de renovar).
      if (outcome instanceof Reply) return send(res, outcome.status, outcome.body, { ...renewed, ...outcome.headers }, outcome.pretty);
      // Sin valor, `{ ok: true }`; un `null` a propósito ("aún no hay perfil") se respeta.
      if (outcome.ok) return send(res, handlerAction.status, outcome.value === undefined ? { ok: true } : outcome.value, renewed);

      const error = outcome.error;
      if (error.code === "FORBIDDEN") options.onDenied?.(user.id);
      const [status, errorBody] = errorResponse(error);
      send(res, status, errorBody, renewed);
    } catch (error) {
      logger.error(`Error inesperado en ${options.route}`, error, { route: options.route });
      send(res, 500, { error: "Error interno del servidor" });
    }
  };
  // El cuerpo no se lee en GET: no se documenta.
  const operations = METHODS.flatMap((method) => {
    const definition = options[method];
    return definition ? [{ method, access: "session" as const, status: definition.status, summary: definition.summary, body: method === "GET" ? undefined : definition.schema, query: definition.query }] : [];
  });
  return documentHandler(handler, { kind: "endpoint", route: options.route, operations });
}
