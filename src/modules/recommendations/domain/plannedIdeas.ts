import ideas from "./catalog/plannedIdeas.json" with { type: "json" };

/** Para cuándo se pide la idea. */
export const IDEA_MOMENTS = ["today", "weekend", "holidays"] as const;
export type IdeaMoment = (typeof IDEA_MOMENTS)[number];

/**
 * RF-49: ideas de una categoría para hoy, el fin de semana o las vacaciones.
 * Contenido curado (RD-09, CAT-01): claves, categoría, momento y las situaciones
 * de RF-42 con las que chocan, aquí; los textos, en `ideasMomento.ideas.<clave>`.
 * Se quitan las que chocan con lo que la persona marcó como difícil.
 */
export function plannedIdeasFor(categoryKey: string, moment: IdeaMoment, difficultyTags: readonly string[]): string[] {
  return ideas.filter((idea) => idea.category === categoryKey && idea.moment === moment && !idea.clashesWith.some((situation) => difficultyTags.includes(situation))).map((idea) => idea.key);
}
