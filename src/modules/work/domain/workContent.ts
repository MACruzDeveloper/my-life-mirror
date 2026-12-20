import content from "./catalog/content.json" with { type: "json" };

export interface WorkLink {
  readonly key: string;
  readonly url: string;
}

/** Para quién es una tarjeta: con trabajo, sin él, solo autónomos o para todo el mundo (sin `for`). */
export type CardAudience = "withJob" | "withoutJob" | "selfEmployed";

export interface WorkCard {
  readonly key: string;
  readonly for?: CardAudience;
  readonly links?: readonly string[];
}

/**
 * RF-49 (Trabajo): las tarjetas que solo informan, como datos (CAT-01). Textos
 * en `trabajo.search`, `trabajo.balance`, `trabajo.rights`, `trabajo.grow` y `trabajo.enlaces`.
 * Con fuentes oficiales de España; fuera de España, se dice que cambia.
 */
export const WORK_CONTENT: {
  readonly links: readonly WorkLink[];
  readonly search: readonly WorkCard[];
  readonly balance: readonly WorkCard[];
  readonly rights: readonly WorkCard[];
  readonly grow: readonly WorkCard[];
} = content as never;

export function workLink(key: string): WorkLink {
  return WORK_CONTENT.links.find((link) => link.key === key)!;
}
