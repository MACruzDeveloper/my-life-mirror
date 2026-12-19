import content from "./catalog/content.json" with { type: "json" };

/** Un sitio de fuera, con su enlace. El nombre y el texto, en las traducciones. */
export interface ExternalLink {
  readonly key: string;
  readonly url: string;
}

/**
 * RF-49 (Voluntariado): las tarjetas que solo informan, como datos (CAT-01).
 * Textos en `voluntariado.antes`, `voluntariado.donde`, `voluntariado.ong` y
 * `voluntariado.donar`; los de la fase 2, en `voluntariado.casaCoche` y `voluntariado.teAfecta`. Sin lista de "ONG recomendadas": se enseña a elegir y
 * dónde comprobarlo (decisión del autor, 19 dic. 2026).
 */
export const VOLUNTEERING_CONTENT: {
  readonly beforeYouHelp: readonly string[];
  readonly platforms: readonly ExternalLink[];
  readonly choosing: readonly string[];
  readonly checkers: readonly ExternalLink[];
  readonly donations: readonly string[];
  /** Fase 2: las ayudas para la casa (IDAE) y la consulta de la etiqueta del coche (DGT). */
  readonly footprintLinks: readonly ExternalLink[];
  /** Fase 2: "Lo que te puede afectar", cada tema con su fuente oficial si la hay. Revisado a mano (dic. 2026), sin noticias en directo. */
  readonly affects: readonly { readonly key: string; readonly url?: string }[];
} = content;

/** El enlace de fuera con esa clave (está en el catálogo: si no, el test de integridad avisa). */
export function footprintLink(key: "idae" | "dgt"): ExternalLink {
  return VOLUNTEERING_CONTENT.footprintLinks.find((link) => link.key === key)!;
}

/** Una búsqueda en la web, en otra pestaña (para lo que cambia por ciudad, como la zona de bajas emisiones). */
export function webSearchUrl(query: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}
