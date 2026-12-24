import { type Result, err, ok } from "#shared/domain/Result.js";
import type { Clock } from "#shared/domain/Clock.js";
import { ValidationError } from "#shared/domain/DomainError.js";
import { SPORT_COMPANY, SPORT_CURRENT, SPORT_DAYS, SPORT_INTENSITY, type SportAnswers, type SportProfileRepository, isOneOf } from "../domain/SportProfile.js";

export interface SportProfileInput {
  userId: string;
  current: string;
  daysPerWeek: number;
  company: string;
  intensity: string;
}

/** Caso de uso — RF-49 (Deporte): guardar "Tu punto de partida" (la fila entera, una por persona). */
export function createSaveSportProfile({ sportProfileRepository, clock }: { sportProfileRepository: SportProfileRepository; clock: Clock }) {
  return async function saveSportProfile(input: SportProfileInput): Promise<Result<SportAnswers, ValidationError>> {
    const { current, daysPerWeek, company, intensity } = input;
    if (!isOneOf(SPORT_CURRENT, current) || !isOneOf(SPORT_DAYS, daysPerWeek) || !isOneOf(SPORT_COMPANY, company) || !isOneOf(SPORT_INTENSITY, intensity)) {
      return err(new ValidationError("Unknown answer"));
    }
    await sportProfileRepository.save({ userId: input.userId.trim(), current, daysPerWeek, company, intensity, updatedAt: clock.now() });
    return ok({ current, daysPerWeek, company, intensity });
  };
}

/** Caso de uso — RF-49 (Deporte): las respuestas, o `null` si todavía no hay. */
export function createGetSportProfile(sportProfileRepository: SportProfileRepository) {
  return async function getSportProfile(userId: string): Promise<Result<SportAnswers | null, never>> {
    const profile = await sportProfileRepository.findByUserId(userId.trim());
    return ok(profile ? { current: profile.current, daysPerWeek: profile.daysPerWeek, company: profile.company, intensity: profile.intensity } : null);
  };
}
