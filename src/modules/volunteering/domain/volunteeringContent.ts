import content from "./catalog/content.json" with { type: "json" };

/** Un sitio de fuera, con su enlace. El nombre y el texto, en las traducciones. */
export interface ExternalLink {
  readonly key: string;
  readonly url: string;
}

/**
 * RF-49 (Voluntariado): las tarjetas que solo informan, como datos (CAT-01).
 * Textos en `voluntariado.antes`, `voluntariado.donde`, `voluntariado.ong` y
 * `voluntariado.donar`. Sin lista de "ONG recomendadas": se enseña a elegir y
 * dónde comprobarlo (decisión del autor, 19 dic. 2026).
 */
export const VOLUNTEERING_CONTENT: {
  readonly beforeYouHelp: readonly string[];
  readonly platforms: readonly ExternalLink[];
  readonly choosing: readonly string[];
  readonly checkers: readonly ExternalLink[];
  readonly donations: readonly string[];
} = content;
