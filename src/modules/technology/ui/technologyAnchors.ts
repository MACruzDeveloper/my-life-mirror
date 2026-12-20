/** RF-49 (Tecnología): el bloque "La IA, para ti", para llegar a él desde otras páginas. */
export const AI_ANCHOR = "tecnologia-ia";

/** Las pestañas por área: un enlace a una pestaña baja hasta aquí, no al principio del bloque (en móvil quedarían fuera de la pantalla). */
export const AI_AREAS_ANCHOR = "tecnologia-ia-areas";

/** `#ia-<clave>`: abre la pestaña de esa categoría. */
const TAB_HASH_PREFIX = "#ia-";

/** El enlace a la pestaña de una categoría en "La IA, para ti". */
export function aiTabLink(category: string): string {
  return `/categorias/tecnologia${TAB_HASH_PREFIX}${category}`;
}

/** La categoría que pide el enlace (`#ia-economia` → `economia`), o `undefined`. */
export function aiTabFromHash(hash: string): string | undefined {
  return hash.startsWith(TAB_HASH_PREFIX) ? hash.slice(TAB_HASH_PREFIX.length) : undefined;
}
