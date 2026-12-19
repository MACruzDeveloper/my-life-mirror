import { type Result, err, ok } from "#shared/domain/Result.js";
import type { Clock } from "#shared/domain/Clock.js";
import { ValidationError } from "#shared/domain/DomainError.js";
import { CAR_LABELS, type CarLabel, type FootprintRepository, HABITS, HOME_RATINGS, type HomeRating } from "../domain/Footprint.js";

export interface FootprintView {
  doing: string[];
  wanted: string[];
  homeRating?: HomeRating;
  carLabel?: CarLabel;
}

const HABIT_KEYS = HABITS.map((habit) => habit.key);

function optionals(input: { homeRating?: HomeRating; carLabel?: CarLabel }) {
  return { ...(input.homeRating ? { homeRating: input.homeRating } : {}), ...(input.carLabel ? { carLabel: input.carLabel } : {}) };
}

/** Caso de uso — RF-49 (Voluntariado, Tu huella): lo guardado, o `null` si no ha respondido nada. */
export function createGetFootprint(footprintRepository: FootprintRepository) {
  return async function getFootprint(userId: string): Promise<Result<FootprintView | null, never>> {
    const footprint = await footprintRepository.findByUserId(userId.trim());
    if (!footprint) return ok(null);
    return ok({ doing: [...footprint.doing], wanted: [...footprint.wanted], ...optionals(footprint) });
  };
}

/** Caso de uso — RF-49 (Voluntariado, Tu huella): guardar los hábitos (en el orden del catálogo; lo que ya hace no está en "quiero"), la casa y el coche. */
export function createSaveFootprint({ footprintRepository, clock }: { footprintRepository: FootprintRepository; clock: Clock }) {
  return async function saveFootprint(input: { userId: string; doing: readonly string[]; wanted: readonly string[]; homeRating?: HomeRating; carLabel?: CarLabel }): Promise<Result<FootprintView, ValidationError>> {
    if ([...input.doing, ...input.wanted].some((key) => !HABIT_KEYS.includes(key))) return err(new ValidationError("Unknown habit"));
    if (input.homeRating !== undefined && !HOME_RATINGS.includes(input.homeRating)) return err(new ValidationError("Unknown energy rating"));
    if (input.carLabel !== undefined && !CAR_LABELS.includes(input.carLabel)) return err(new ValidationError("Unknown car label"));
    const doing = HABIT_KEYS.filter((key) => input.doing.includes(key));
    const wanted = HABIT_KEYS.filter((key) => input.wanted.includes(key) && !doing.includes(key));
    const view: FootprintView = { doing, wanted, ...optionals(input) };
    await footprintRepository.save({ userId: input.userId.trim(), ...view, updatedAt: clock.now() });
    return ok(view);
  };
}
