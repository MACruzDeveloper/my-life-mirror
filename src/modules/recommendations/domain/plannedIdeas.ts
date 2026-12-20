import ideas from "./catalog/plannedIdeas.json" with { type: "json" };

/** Para cuándo se pide la idea. */
export const IDEA_MOMENTS = ["today", "weekend", "holidays"] as const;
export type IdeaMoment = (typeof IDEA_MOMENTS)[number];

/** Para quién es la idea, en las páginas que la distinguen (Pareja: sin pareja o con pareja; Familia: con hijos o sin hijos). */
export type IdeaAudience = "single" | "partnered" | "withKids" | "adults";

interface PlannedIdea {
  key: string;
  category: string;
  moment: string;
  clashesWith: string[];
  audience?: IdeaAudience;
}

/**
 * RF-49: ideas de una categoría para hoy, el fin de semana o las vacaciones.
 * Contenido curado (RD-09, CAT-01): claves, categoría, momento, para quién (si
 * la página lo distingue) y las situaciones de RF-42 con las que chocan, aquí;
 * los textos, en `ideasMomento.ideas.<clave>`. Se quitan las que chocan con lo
 * que la persona marcó como difícil y, con `audience`, las que son para la otra
 * situación; sin `audience` (no la ha dicho), salen todas.
 */
export function plannedIdeasFor(categoryKey: string, moment: IdeaMoment, difficultyTags: readonly string[], audience?: IdeaAudience): string[] {
  return (ideas as PlannedIdea[])
    .filter((idea) => idea.category === categoryKey && idea.moment === moment && (audience === undefined || idea.audience === undefined || idea.audience === audience))
    .filter((idea) => !idea.clashesWith.some((situation) => difficultyTags.includes(situation)))
    .map((idea) => idea.key);
}
