import everyday from "./catalog/everyday.json" with { type: "json" };

/**
 * RF-49 (Tecnología, fase 2): lo práctico del día a día. Contenido curado
 * (CAT-01); los textos, en `tecnologia.pantallas.*`, `tecnologia.casa.*` y
 * `tecnologia.robots.*`. Sin marcas: solo los sistemas (iPhone, Android) cuando
 * hay que decir dónde está un ajuste, y enlaces oficiales o de referencia.
 */
export interface ScreenCard {
  readonly key: string;
  readonly tips: readonly string[];
  readonly links?: readonly string[];
}

export interface TechnologyLink {
  readonly key: string;
  readonly url: string;
}

export const TECHNOLOGY_CONTENT: {
  readonly screens: readonly ScreenCard[];
  readonly links: readonly TechnologyLink[];
  readonly smartHome: { readonly worthIt: readonly string[]; readonly thinkFirst: readonly string[] };
  readonly robots: { readonly today: readonly string[]; readonly start: readonly string[] };
} = everyday;

export function technologyLink(key: string): TechnologyLink | undefined {
  return TECHNOLOGY_CONTENT.links.find((link) => link.key === key);
}
