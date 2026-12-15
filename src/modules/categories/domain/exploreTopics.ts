import topics from "./catalog/exploreTopics.json" with { type: "json" };

/**
 * Los avisos de un tema: `notTherapy`, lo que a veces se ofrece como terapia sin
 * pruebas de que cure nada; `goSlow`, lo intenso, que no es para cualquier momento;
 * `highRisk`, una inversión que puede perder buena parte de su valor en poco tiempo.
 */
export const EXPLORE_NOTICES = ["notTherapy", "goSlow", "highRisk"] as const;
export type ExploreNotice = (typeof EXPLORE_NOTICES)[number];

export interface ExploreTopic {
  readonly key: string;
  readonly category: string;
  readonly notice?: ExploreNotice;
}

/**
 * RF-49, "Para explorar": qué es cada cosa y cómo suele ser, sin recomendarla ni
 * prometer nada. Contenido curado (CAT-01): claves y avisos, aquí; los textos, en
 * `explorar.temas.<clave>`. Solo entra lo que es legal y no pone en riesgo a nadie.
 */
export function exploreTopicsFor(categoryKey: string): ExploreTopic[] {
  return (topics as ExploreTopic[]).filter((topic) => topic.category === categoryKey);
}
