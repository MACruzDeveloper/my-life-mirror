import type { z } from "zod";
import type { HttpHandler } from "./router.js";

export type ApiMethod = "GET" | "POST" | "PATCH" | "DELETE";
/** Con sesión (401 sin ella), pública (sin sesión) u opcional (responde con o sin ella). */
export type ApiAccess = "session" | "public" | "optional";

export interface OperationDescription {
  readonly method: ApiMethod;
  readonly access: ApiAccess;
  /** El estado de éxito. */
  readonly status: number;
  readonly summary?: string;
  /** El esquema zod que valida el cuerpo, si la operación lo lee. */
  readonly body?: z.ZodTypeAny;
  /** El esquema zod que valida los parámetros de la URL, si los lee. */
  readonly query?: z.ZodTypeAny;
  readonly rateLimited?: boolean;
}

export type ApiDescription =
  | { readonly kind: "endpoint"; readonly route: string; readonly operations: readonly OperationDescription[] }
  | { readonly kind: "router"; readonly prefix: string; readonly routes: Readonly<Record<string, HttpHandler>> };

const DESCRIPTION = Symbol.for("mylifemirror.apiDescription");

/**
 * Cuelga del handler lo que hace (ruta, métodos, esquemas y estados) para generar la
 * documentación OpenAPI (`npm run docs:api`). No cambia lo que hace el handler: lo usan las
 * plantillas, así que lo que se documenta es lo mismo que se ejecuta.
 */
export function documentHandler<H extends HttpHandler>(handler: H, description: ApiDescription): H {
  Object.defineProperty(handler, DESCRIPTION, { value: description });
  return handler;
}

/** La descripción de un handler; `undefined` si está escrito a mano sin plantilla. */
export function documentationOf(handler: HttpHandler): ApiDescription | undefined {
  return (handler as HttpHandler & { [DESCRIPTION]?: ApiDescription })[DESCRIPTION];
}
