import { z } from "zod";
import { SESSION_COOKIE } from "#shared/infrastructure/cookies.js";
import { type ApiMethod, type OperationDescription, documentationOf } from "#shared/infrastructure/http/apiDescription.js";
import type { HttpHandler } from "#shared/infrastructure/http/router.js";
import { STATUS_BY_CODE } from "#shared/infrastructure/http/sessionHandler.js";

/** Una función de `api/`: su archivo (relativo a `api/`) y su handler. */
export interface ApiModule {
  readonly file: string;
  readonly handler: HttpHandler;
}

type JsonSchema = Record<string, unknown>;

interface Operation {
  operationId: string;
  summary: string;
  tags: string[];
  security: Record<string, string[]>[];
  parameters?: { name: string; in: "query"; required: boolean; schema: JsonSchema }[];
  requestBody?: { required: true; content: { "application/json": { schema: JsonSchema } } };
  responses: Record<string, unknown>;
}

export interface OpenApiDocument {
  openapi: "3.1.0";
  info: { title: string; version: string; description: string };
  servers: { url: string }[];
  tags: { name: string; description: string }[];
  paths: Record<string, Partial<Record<Lowercase<ApiMethod>, Operation>>>;
  components: { schemas: Record<string, JsonSchema>; responses: Record<string, unknown>; securitySchemes: Record<string, unknown> };
}

/** La forma de todo error de la API (`errorResponse` y las plantillas). Un test comprueba que no diverge. */
export const ErrorBody = z.object({
  error: z.string().meta({ description: "Mensaje en español, para el log o para mostrar" }),
  code: z.string().optional().meta({ description: "Código estable del error (SESSION_EXPIRED, NOT_FOUND, RATE_LIMITED…)" }),
  reason: z.string().optional(),
  rules: z.array(z.string()).optional(),
});

const METHOD_ORDER: readonly ApiMethod[] = ["GET", "POST", "PATCH", "DELETE"];

const TAGS: Record<string, string> = {
  accounts: "Cuenta y sesión: registro, inicio y cierre de sesión, contraseñas, perfil, exportar y borrar los datos.",
  admin: "Panel de administración. Solo admin: 403 si el rol no basta.",
  agenda: "Lo que cada persona apunta en las páginas de categoría: eventos, viajes, fechas, favoritos, finanzas, hábitos…",
  assessments: "Las evaluaciones (la nota de cada categoría) y su historial.",
  categories: "Las categorías de cada persona, el catálogo, el diario de experiencias, lo compartido y el contenido de cada página.",
  consent: "Consentimiento para las categorías con datos sensibles (RGPD, art. 9).",
  recommendations: "Ideas del catálogo curado, reacciones y personalización con IA.",
};

/** Las respuestas de error comunes: la plantilla las da, se documenten o no. */
const COMMON_RESPONSES = {
  BadRequest: "Petición mal formada (el cuerpo no cumple el esquema) o error de validación del caso de uso",
  Unauthorized: "Sin sesión o caducada (`SESSION_EXPIRED`)",
  Forbidden: "Petición desde otra web (origen) o sin permiso (rol)",
  PayloadTooLarge: "Cuerpo demasiado grande",
  TooManyRequests: "Demasiados intentos (`RATE_LIMITED`); la cabecera `Retry-After` dice cuántos segundos esperar",
  InternalError: "Error inesperado (queda en el log)",
} as const;

function describeApi(): string {
  const codes = Object.entries(STATUS_BY_CODE)
    .map(([code, status]) => `| \`${code}\` | ${status} |`)
    .join("\n");
  return [
    "La API de MyLifeMirror, generada desde los esquemas zod que validan cada controlador (`npm run docs:api`). **Solo en local, contra el Supabase de Docker** (`npm run dev:local`).",
    "",
    "**Probar con sesión.** La sesión va en una cookie `HttpOnly` (`sesion`), que JavaScript no puede leer ni poner: el botón *Authorize* no sirve para ella. Inicia sesión con `POST /api/accounts/login` aquí mismo, o en la app en esta misma ventana; las llamadas siguientes llevan la cookie solas.",
    "",
    "**Errores.** Todos tienen la forma `ErrorBody`. Un error del caso de uso se traduce con una sola tabla (el resto, 400):",
    "",
    "| Código | Estado |",
    "|---|---|",
    codes,
  ].join("\n");
}

/** Un esquema zod de entrada a JSON Schema 2020-12 (el de OpenAPI 3.1). Comprueba sus ejemplos. */
function toSchema(schema: z.ZodTypeAny, where: string): JsonSchema {
  for (const example of (z.globalRegistry.get(schema)?.examples as unknown[] | undefined) ?? []) {
    if (!schema.safeParse(example).success) throw new Error(`El ejemplo de ${where} no cumple su esquema.`);
  }
  // `io: "input"`: zod quita las claves de más, no las rechaza (con "output" saldría additionalProperties: false).
  // Sin `$schema`: OpenAPI 3.1 ya usa ese dialecto.
  const json = z.toJSONSchema(schema, { io: "input", unrepresentable: "throw" }) as JsonSchema;
  delete json.$schema;
  return json;
}

/** Cada propiedad del esquema de la query, un parámetro `in: query`. */
function parametersOf(schema: z.ZodTypeAny, where: string): NonNullable<Operation["parameters"]> {
  const json = toSchema(schema, where) as { properties?: Record<string, JsonSchema>; required?: string[] };
  return Object.entries(json.properties ?? {}).map(([name, property]) => ({ name, in: "query" as const, required: json.required?.includes(name) ?? false, schema: property }));
}

function responsesOf(operation: OperationDescription): Record<string, unknown> {
  const ref = (name: keyof typeof COMMON_RESPONSES) => ({ $ref: `#/components/responses/${name}` });
  const responses: Record<string, unknown> = {
    [operation.status]: { description: "Correcto", content: { "application/json": { schema: {} } } },
    400: ref("BadRequest"),
    403: ref("Forbidden"),
    500: ref("InternalError"),
  };
  if (operation.access === "session") responses[401] = ref("Unauthorized");
  if (operation.body) responses[413] = ref("PayloadTooLarge");
  if (operation.rateLimited) responses[429] = ref("TooManyRequests");
  return Object.fromEntries(Object.entries(responses).sort(([a], [b]) => Number(a) - Number(b)));
}

const SECURITY = { session: [{ sesion: [] }], public: [], optional: [{}, { sesion: [] }] } as const;

function toOperation(route: string, operation: OperationDescription): Operation {
  const tag = route.split("/")[2];
  return {
    operationId: `${operation.method.toLowerCase()}_${route.replace(/^\/api\//, "").replace(/[/-]/g, "_")}`,
    summary: operation.summary ?? `${operation.method} ${route}`,
    tags: [tag],
    security: SECURITY[operation.access].map((entry) => ({ ...entry })),
    ...(operation.query && { parameters: parametersOf(operation.query, `la query de ${operation.method} ${route}`) }),
    ...(operation.body && { requestBody: { required: true as const, content: { "application/json": { schema: toSchema(operation.body, `${operation.method} ${route}`) } } } }),
    responses: responsesOf(operation),
  };
}

/**
 * Genera el documento OpenAPI 3.1 de la API a partir de las funciones de `api/`: cada plantilla
 * (`sessionHandler`, `publicHandler`, `createRouter`) lleva su descripción, así que no hay una
 * segunda lista de rutas que mantener. Un handler sin plantilla para el generador, con su nombre.
 */
export function buildOpenApiDocument({ modules, version }: { modules: readonly ApiModule[]; version: string }): OpenApiDocument {
  const endpoints: { route: string; operations: readonly OperationDescription[] }[] = [];
  const missing: string[] = [];

  for (const { file, handler } of modules) {
    const description = documentationOf(handler);
    if (!description) {
      missing.push(file);
    } else if (description.kind === "endpoint") {
      endpoints.push(description);
    } else {
      for (const [key, routeHandler] of Object.entries(description.routes)) {
        const route = documentationOf(routeHandler);
        if (!route || route.kind !== "endpoint") {
          missing.push(`${file} → ${key}`);
          continue;
        }
        const expected = `${description.prefix}${key}`;
        if (route.route !== expected) throw new Error(`Ruta incoherente en ${file} → ${key}: declara ${route.route}, pero se sirve en ${expected}.`);
        endpoints.push(route);
      }
    }
  }
  if (missing.length > 0) throw new Error(`Sin documentar (usa una plantilla, sessionHandler o publicHandler, o documentHandler): ${missing.join(", ")}`);

  const paths: OpenApiDocument["paths"] = {};
  for (const { route, operations } of [...endpoints].sort((a, b) => a.route.localeCompare(b.route))) {
    const sorted = [...operations].sort((a, b) => METHOD_ORDER.indexOf(a.method) - METHOD_ORDER.indexOf(b.method));
    paths[route] = Object.fromEntries(sorted.map((operation) => [operation.method.toLowerCase(), toOperation(route, operation)]));
  }
  const usedTags = [...new Set(endpoints.map(({ route }) => route.split("/")[2]))].sort();

  return {
    openapi: "3.1.0",
    info: { title: "MyLifeMirror API", version, description: describeApi() },
    servers: [{ url: "/" }],
    tags: usedTags.map((name) => ({ name, description: TAGS[name] ?? "" })),
    paths,
    components: {
      schemas: { ErrorBody: toSchema(ErrorBody, "ErrorBody") },
      responses: Object.fromEntries(
        Object.entries(COMMON_RESPONSES).map(([name, description]) => [name, { description, content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorBody" } } } }]),
      ),
      securitySchemes: { sesion: { type: "apiKey", in: "cookie", name: SESSION_COOKIE, description: "Cookie HttpOnly que pone el inicio de sesión; no se puede pegar a mano." } },
    },
  };
}
