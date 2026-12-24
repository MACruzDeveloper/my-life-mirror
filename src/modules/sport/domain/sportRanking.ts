import sports from "./catalog/sports.json" with { type: "json" };
import type { SportAnswers } from "./SportProfile.js";

export const SPORT_IMPACTS = ["low", "medium", "high"] as const;
export type SportImpact = (typeof SPORT_IMPACTS)[number];

export const SPORT_PLACES = ["water", "outdoor", "center", "home"] as const;
export type SportPlace = (typeof SPORT_PLACES)[number];

export interface Sport {
  readonly key: string;
  /** En grupo, por tu cuenta o de las dos formas. */
  readonly company: "group" | "solo" | "both";
  /** Cuánto castiga las articulaciones y la espalda. */
  readonly impact: SportImpact;
  /** Cuánto cansa: 1 poco, 3 mucho. */
  readonly effort: 1 | 2 | 3;
  readonly places: readonly SportPlace[];
  /** Hay versión adaptada (en silla, para personas ciegas…), en clubes o federaciones. */
  readonly adapted: boolean;
}

/**
 * RF-49 (Deporte): el catálogo. Contenido curado (CAT-01): claves y rasgos, aquí;
 * el nombre y cómo empezar, en `deporte.deportes.<clave>`.
 */
export const SPORTS = sports as Sport[];

/** Años cumplidos el día `now`; sin fecha, ninguno. */
export function ageOn(birthDate: string | undefined, now: Date): number | undefined {
  if (!birthDate) return undefined;
  const [year, month, day] = birthDate.split("-").map(Number);
  const hadBirthday = now.getUTCMonth() + 1 > month || (now.getUTCMonth() + 1 === month && now.getUTCDate() >= day);
  return now.getUTCFullYear() - year - (hadBirthday ? 0 : 1);
}

function score(sport: Sport, profile: SportAnswers | undefined, age: number | undefined): number {
  let points = 0;
  if (profile) {
    // Suave: manda el impacto; entre los de bajo impacto, el orden del catálogo (de más a menos accesible).
    if (profile.intensity === "gentle") points += (sport.impact === "low" ? 3 : sport.impact === "high" ? -2 : 0) + (sport.effort === 3 ? -1 : 0);
    if (profile.intensity === "moderate") points += (sport.effort === 2 ? 2 : 0) + (sport.impact !== "high" ? 1 : 0);
    if (profile.intensity === "intense") points += sport.effort === 3 ? 3 : sport.effort === 2 ? 1 : 0;
    if (profile.company !== "any") points += sport.company === profile.company || sport.company === "both" ? 2 : -1;
    // Quien empieza, mejor por algo que no castigue; con rutina y tiempo, puede con más.
    if (profile.current !== "routine" && sport.impact === "low") points += 1;
    if (profile.current === "routine" && profile.daysPerWeek === 3 && sport.effort === 3) points += 1;
  }
  if (age !== undefined && age >= 55) points += (sport.impact === "low" ? 2 : sport.impact === "high" ? -2 : 0) + (sport.effort === 3 ? -1 : 0);
  else if (age !== undefined && age >= 40) points += sport.impact === "low" ? 1 : 0;
  return points;
}

/**
 * Todos los deportes, ordenados para esa persona: lo que encaja con lo que busca
 * y con su edad, primero. Nunca se quita ninguno: a los 65 el rugby sigue ahí,
 * solo más abajo. Con el mismo resultado, el orden del catálogo.
 */
export function rankSports({ profile, age }: { profile?: SportAnswers; age?: number }): Sport[] {
  return SPORTS.map((sport, index) => ({ sport, index, points: score(sport, profile, age) }))
    .sort((a, b) => b.points - a.points || a.index - b.index)
    .map(({ sport }) => sport);
}
