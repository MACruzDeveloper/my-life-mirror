import catalog from "./catalog/habits.json" with { type: "json" };

/**
 * RF-49 (Voluntariado, fase 2): "Tu huella". Lo que cada persona ya hace por el
 * planeta y lo que quiere empezar, la letra del certificado energético de su
 * casa y la etiqueta ambiental de su coche. Centrado en la persona, no en las
 * normas, y sin puntuación (decisión del autor, 19 dic. 2026). Privado, no va
 * a la IA ni se comparte.
 */
export const HABIT_AREAS = ["waste", "transport", "energy", "food", "water"] as const;
export type HabitArea = (typeof HABIT_AREAS)[number];

/** Un hábito, como datos (CAT-01). Texto en `voluntariado.huella.habitos.<clave>`. */
export interface Habit {
  readonly key: string;
  readonly area: HabitArea;
}

export const HABITS = catalog as readonly Habit[];

/** La escala del certificado energético (de la A, la mejor, a la G) o "no lo sé". */
export const HOME_RATINGS = ["A", "B", "C", "D", "E", "F", "G", "unknown"] as const;
export type HomeRating = (typeof HOME_RATINGS)[number];

/** El distintivo ambiental de la DGT (0, ECO, C, B, sin etiqueta), "no lo sé" o "no tengo coche". */
export const CAR_LABELS = ["zero", "eco", "c", "b", "none", "unknown", "noCar"] as const;
export type CarLabel = (typeof CAR_LABELS)[number];

export interface Footprint {
  readonly userId: string;
  /** Claves de `HABITS`, en su orden. */
  readonly doing: readonly string[];
  /** Claves de `HABITS`, en su orden; nunca una que ya está en `doing`. */
  readonly wanted: readonly string[];
  readonly homeRating?: HomeRating;
  readonly carLabel?: CarLabel;
  readonly updatedAt: Date;
}

/** Puerto — ADR-03 apartado 3.3. Una fila por persona. */
export interface FootprintRepository {
  findByUserId(userId: string): Promise<Footprint | undefined>;
  /** Crea o sustituye la de esa persona. */
  save(footprint: Footprint): Promise<void>;
  /** RF-05. Repetible. */
  deleteByUserId(userId: string): Promise<void>;
}
