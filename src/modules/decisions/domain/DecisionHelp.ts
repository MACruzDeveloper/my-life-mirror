/**
 * RF-51, parte C: «Ayúdame a decidir». Nada de esto se guarda: lo que se escribe
 * vive en la pantalla. Aquí solo están las dos cuentas del recorrido, con reglas
 * fijas y sin IA: la balanza de pros y contras y «lo que te funcionó antes».
 */

/** Cuánto pesa un pro o un contra: poco, bastante o mucho. */
export const PRO_CON_WEIGHTS = [1, 2, 3] as const;
export type ProConWeight = (typeof PRO_CON_WEIGHTS)[number];

export type Leaning = "pros" | "cons" | "even";

/** Suma los pesos: un contra que pesa mucho puede más que dos pros pequeños. */
export function balanceOf(pros: readonly { weight: number }[], cons: readonly { weight: number }[]): { pros: number; cons: number; leaning: Leaning } {
  const sum = (items: readonly { weight: number }[]) => items.reduce((total, item) => total + item.weight, 0);
  const prosTotal = sum(pros);
  const consTotal = sum(cons);
  return { pros: prosTotal, cons: consTotal, leaning: prosTotal > consTotal ? "pros" : prosTotal < consTotal ? "cons" : "even" };
}

/** Desde cuántas decisiones que repetirías se cuenta algo, y cuántas veces tiene que aparecer. */
const MIN_REPEATED = 3;
const MIN_APPEARANCES = 2;
const MAX_SHOWN = 3;

export interface WorkedBefore {
  /** Cuántas decisiones revisadas repetirías. */
  readonly total: number;
  readonly influences: readonly { key: string; count: number }[];
  readonly feelings: readonly { key: string; count: number }[];
}

/**
 * Qué tuvo en cuenta y cómo decidió en las decisiones que volvería a tomar igual
 * (no en las que salieron bien: eso sería resultismo). Describe lo que aparece a
 * menudo; no es un consejo. `undefined` si hay pocas o nada se repite.
 */
export function whatWorkedBefore(decisions: readonly { wouldRepeat?: string; influences: readonly string[]; feeling?: string }[]): WorkedBefore | undefined {
  const repeated = decisions.filter((decision) => decision.wouldRepeat === "yes");
  if (repeated.length < MIN_REPEATED) return undefined;
  const often = (keys: (string | undefined)[]) => {
    const counts = new Map<string, number>();
    for (const key of keys) if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
    return [...counts]
      .filter(([, count]) => count >= MIN_APPEARANCES)
      .sort(([keyA, countA], [keyB, countB]) => countB - countA || keyA.localeCompare(keyB))
      .slice(0, MAX_SHOWN)
      .map(([key, count]) => ({ key, count }));
  };
  const influences = often(repeated.flatMap((decision) => decision.influences));
  const feelings = often(repeated.map((decision) => decision.feeling));
  if (influences.length === 0 && feelings.length === 0) return undefined;
  return { total: repeated.length, influences, feelings };
}
