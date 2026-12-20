import catalog from "./catalog/helpIdeas.json" with { type: "json" };
import type { VolunteerCause } from "./VolunteerProfile.js";

/**
 * Una forma de ayudar con tiempo (o con cosas), como datos (CAT-01). Textos en
 * `voluntariado.ideas.lista.<clave>`.
 */
export interface HelpIdea {
  readonly key: string;
  readonly causes: readonly VolunteerCause[];
  /** Una vez, o con regularidad (suele pedir una charla o formación antes). */
  readonly commitment: "once" | "regular";
  readonly place: "home" | "out";
  /** Se puede hacer estas fiestas, sin apuntarse con semanas de antelación. */
  readonly christmas?: boolean;
  /** Se puede ir con peques. */
  readonly withKids?: boolean;
  /** Tiene un sitio que buscar cerca (en Maps): `voluntariado.ideas.lista.<clave>.buscar`. */
  readonly search?: boolean;
}

export const HELP_IDEAS = catalog as readonly HelpIdea[];

/**
 * RF-49 (Voluntariado): "Ideas para ayudar". Primero las de las causas que le
 * mueven y después el resto, en el orden del catálogo: nunca se quita ninguna.
 */
export function helpIdeasFor(causes: readonly VolunteerCause[]): HelpIdea[] {
  const matches = (idea: HelpIdea) => idea.causes.some((cause) => causes.includes(cause));
  return [...HELP_IDEAS.filter(matches), ...HELP_IDEAS.filter((idea) => !matches(idea))];
}
