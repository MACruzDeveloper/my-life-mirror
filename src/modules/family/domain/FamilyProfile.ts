/**
 * RF-49 (Familia): "Tu familia". Solo lo que cambia los planes que propone la
 * página: si hay hijos o hijas (sí, no o prefiero no decirlo), sus edades por
 * tramos (nunca fechas ni nombres) y si en casa hay mascotas. Nada sobre la
 * forma de la familia, la religión ni la cultura: eso lo cubren las tarjetas,
 * que no preguntan. Familia no es sensible; privado, no va a la IA ni se
 * comparte. Decisión del autor, 18 dic. 2026.
 */
export const CHILDREN_ANSWERS = ["yes", "no", "undisclosed"] as const;
export type ChildrenAnswer = (typeof CHILDREN_ANSWERS)[number];

/** De 0 a 3 años, de 4 a 12, adolescentes y mayores de edad. */
export const CHILD_AGES = ["baby", "child", "teen", "adult"] as const;
export type ChildAge = (typeof CHILD_AGES)[number];

export const FAMILY_PETS = ["dog", "cat", "other"] as const;
export type FamilyPet = (typeof FAMILY_PETS)[number];

export interface FamilyProfile {
  readonly userId: string;
  /** Sin responder, no está. */
  readonly children?: ChildrenAnswer;
  /** Solo con hijos; en el orden de `CHILD_AGES`. */
  readonly childAges: readonly ChildAge[];
  /** En el orden de `FAMILY_PETS`; vacía, ninguna (o sin responder). */
  readonly pets: readonly FamilyPet[];
  readonly updatedAt: Date;
}

/** Puerto — ADR-03 apartado 3.3. Una fila por persona. */
export interface FamilyProfileRepository {
  findByUserId(userId: string): Promise<FamilyProfile | undefined>;
  /** Crea o sustituye la de esa persona. */
  save(profile: FamilyProfile): Promise<void>;
  /** RF-05. Repetible. */
  deleteByUserId(userId: string): Promise<void>;
}
