import content from "./catalog/content.json" with { type: "json" };

/**
 * RF-49 (Familia): las tarjetas que solo informan, como datos (CAT-01). Los
 * textos, en `familia.formas`, `familia.momentos` y `familia.mascotasBloque`.
 * Las fiestas van por tipo de momento, no por religión: "las que celebréis".
 */
export const FAMILY_CONTENT: { readonly shapes: readonly string[]; readonly seasons: readonly string[]; readonly pets: readonly string[] } = content;
