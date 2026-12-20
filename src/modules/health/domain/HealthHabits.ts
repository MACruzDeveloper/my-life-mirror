import catalog from "./catalog/habits.json" with { type: "json" };

/**
 * RF-49 (Salud): "Tus hábitos". Lo que la persona ya hace bien y lo que quiere
 * cambiar, elegido de una lista (sin texto libre ni puntuación). Son datos de
 * salud (RGPD art. 9): solo se guardan con Salud activa, que pide el
 * consentimiento; privados, nunca a la IA. La app no deduce nada de ellos
 * (RES-09): para lo que la persona quiere cambiar, enseña cómo empezar y quién
 * puede ayudar, porque lo ha pedido.
 */
export const HABIT_KINDS = ["good", "change"] as const;
export type HabitKind = (typeof HABIT_KINDS)[number];

/** Un hábito, como datos (CAT-01). Textos en `salud.habitos.*`. Los de cambiar, con quién ayuda y enlaces oficiales. */
export interface HealthHabit {
  readonly key: string;
  readonly kind: HabitKind;
  readonly helpers?: readonly string[];
  readonly links?: readonly string[];
  /** Si dejarlo ahorra dinero: «Días sin» pregunta cuánto se gastaba al día. */
  readonly money?: boolean;
}

export const HEALTH_HABITS = catalog as readonly HealthHabit[];

export interface HealthHabits {
  readonly userId: string;
  /** Lo que ya hace bien: claves de `HEALTH_HABITS` de tipo `good`, en su orden. */
  readonly doing: readonly string[];
  /** Lo que quiere cambiar: claves de tipo `change`, en su orden. */
  readonly changing: readonly string[];
  readonly updatedAt: Date;
}

/** Puerto — ADR-03 apartado 3.3. Una fila por persona. */
export interface HealthHabitsRepository {
  findByUserId(userId: string): Promise<HealthHabits | undefined>;
  /** Crea o sustituye la de esa persona. */
  save(habits: HealthHabits): Promise<void>;
  /** RF-05. Repetible. */
  deleteByUserId(userId: string): Promise<void>;
}
