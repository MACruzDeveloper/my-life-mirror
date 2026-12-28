import type { ServerResponse } from "node:http";
import type { z } from "zod";
import { type AppContext, getAppContext } from "#shared/infrastructure/container.js";
import { logger } from "#shared/infrastructure/logger.js";
import { documentHandler } from "./apiDescription.js";
import type { HttpHandler, HttpRequest } from "./router.js";
import { type Outcome, Reply, errorResponse, parseQuery } from "./sessionHandler.js";

interface PublicReadOptions<Q extends z.ZodTypeAny | undefined> {
  /** Para el log de errores inesperados. */
  route: string;
  /** Una línea para la documentación de la API (OpenAPI). */
  summary?: string;
  /** Los parámetros de la URL (`?category=`): un objeto zod con un `.max()` en cada texto. */
  query?: Q;
  execute: (input: { context: AppContext; query: Q extends z.ZodTypeAny ? z.infer<Q> : undefined; req: HttpRequest }) => Promise<Outcome>;
  /** Para los tests; por defecto, el contexto del proceso. */
  getContext?: () => AppContext;
}

/**
 * Plantilla de los controladores que leen contenido común SIN sesión (UX-15):
 * los textos del catálogo, lo que administración cambia en una página y los
 * vídeos. Solo `GET` (405), la query validada con zod (400), nunca datos de una persona, nada en caché, y la
 * misma tabla de errores que `sessionHandler`. Sin cuerpo que validar ni
 * cambios que frenar: por eso no lleva tope de intentos.
 */
export function publicReadHandler<Q extends z.ZodTypeAny | undefined = undefined>(options: PublicReadOptions<Q>): HttpHandler {
  const getContext = options.getContext ?? getAppContext;

  function send(res: ServerResponse, status: number, body: unknown, headers: Record<string, string | string[]> = {}) {
    res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers });
    res.end(JSON.stringify(body));
  }

  const handler: HttpHandler = async (req, res) => {
    try {
      if (req.method !== "GET") return send(res, 405, { error: "Método no permitido" });
      const query = parseQuery(req.url, options.query);
      if (query === null) return send(res, 400, { error: "Petición mal formada" });
      const outcome = await options.execute({ context: getContext(), query: query as Parameters<typeof options.execute>[0]["query"], req });
      if (outcome instanceof Reply) return send(res, outcome.status, outcome.body, outcome.headers);
      if (outcome.ok) return send(res, 200, outcome.value === undefined ? { ok: true } : outcome.value);
      send(res, ...errorResponse(outcome.error));
    } catch (error) {
      logger.error(`Error inesperado en ${options.route}`, error, { route: options.route });
      send(res, 500, { error: "Error interno del servidor" });
    }
  };
  return documentHandler(handler, {
    kind: "endpoint",
    route: options.route,
    operations: [{ method: "GET", access: "public", status: 200, summary: options.summary, ...(options.query && { query: options.query }) }],
  });
}
