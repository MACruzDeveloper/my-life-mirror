/**
 * RF-49 (Deporte): "Tu punto de partida". Cómo está la persona hoy y qué busca:
 * si hace deporte, cuántos días podría, si prefiere en grupo o por su cuenta y
 * cuánta intensidad quiere. Son preferencias, no datos de salud: nunca se
 * pregunta por una dolencia ni por una discapacidad (quien quiera algo suave con
 * la espalda elige "suave"; el deporte adaptado es un filtro que cualquiera
 * puede pulsar). Privado: no se envía a la IA ni se comparte. Solo ordena el
 * catálogo de deportes.
 */
export interface SportProfile {
  readonly userId: string;
  readonly current: SportCurrent;
  readonly daysPerWeek: SportDays;
  readonly company: SportCompany;
  readonly intensity: SportIntensity;
  readonly updatedAt: Date;
}

/** Si hace deporte ahora: nada, de vez en cuando o con rutina. */
export const SPORT_CURRENT = ["none", "sometimes", "routine"] as const;
export type SportCurrent = (typeof SPORT_CURRENT)[number];

/** Cuántos días a la semana podría: 1, 2, o 3 o más. */
export const SPORT_DAYS = [1, 2, 3] as const;
export type SportDays = (typeof SPORT_DAYS)[number];

export const SPORT_COMPANY = ["group", "solo", "any"] as const;
export type SportCompany = (typeof SPORT_COMPANY)[number];

/** `gentle`: algo suave, que cuide la espalda y las articulaciones. */
export const SPORT_INTENSITY = ["gentle", "moderate", "intense"] as const;
export type SportIntensity = (typeof SPORT_INTENSITY)[number];

export type SportAnswers = Pick<SportProfile, "current" | "daysPerWeek" | "company" | "intensity">;

export function isOneOf<T extends string | number>(list: readonly T[], value: unknown): value is T {
  return (list as readonly unknown[]).includes(value);
}

/** Puerto — ADR-03 apartado 3.3. Una fila por persona. */
export interface SportProfileRepository {
  findByUserId(userId: string): Promise<SportProfile | null>;
  save(profile: SportProfile): Promise<void>;
  /** Borra la del usuario (RF-05). Repetible. */
  deleteByUserId(userId: string): Promise<void>;
}
