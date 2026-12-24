/**
 * RF-49 (Voluntariado): "Cómo quieres ayudar". Las causas que le mueven y si
 * prefiere ayudar con tiempo, con dinero o con las dos cosas: solo ordenan las
 * ideas de la página. Nunca el nombre de una ONG concreta: pertenecer a una
 * puede revelar creencias o ideas políticas (decisión del autor, 19 dic. 2026).
 * Privado, no va a la IA ni se comparte.
 */
export const VOLUNTEER_CAUSES = ["elderly", "children", "animals", "nature", "homeless", "health", "refugees", "education"] as const;
export type VolunteerCause = (typeof VOLUNTEER_CAUSES)[number];

export const HELP_WAYS = ["time", "money", "both"] as const;
export type HelpWay = (typeof HELP_WAYS)[number];

export interface VolunteerProfile {
  readonly userId: string;
  /** En el orden de `VOLUNTEER_CAUSES`; vacía, ninguna (o sin responder). */
  readonly causes: readonly VolunteerCause[];
  /** Sin responder, no está. */
  readonly way?: HelpWay;
  readonly updatedAt: Date;
}

/** Puerto — ADR-03 apartado 3.3. Una fila por persona. */
export interface VolunteerProfileRepository {
  findByUserId(userId: string): Promise<VolunteerProfile | undefined>;
  /** Crea o sustituye la de esa persona. */
  save(profile: VolunteerProfile): Promise<void>;
  /** RF-05. Repetible. */
  deleteByUserId(userId: string): Promise<void>;
}
