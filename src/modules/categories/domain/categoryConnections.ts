import connections from "./catalog/connections.json" with { type: "json" };

/**
 * RF-49: «Conectado con», el bloque común de cada página con 2 o 3 páginas
 * relacionadas (Salud con Deporte, Aventura y Espiritualidad…), como datos
 * (CAT-01). El motivo de cada enlace, en `conectado.motivos.<desde>.<hacia>`.
 * Igual para todo el mundo: no depende de lo que haya respondido nadie.
 */
export const CATEGORY_CONNECTIONS: readonly { readonly from: string; readonly to: string }[] = connections;

/** Las páginas con las que enlaza una, en su orden. */
export function connectionsOf(key: string): string[] {
  return CATEGORY_CONNECTIONS.filter((connection) => connection.from === key).map((connection) => connection.to);
}
