import { type Result, err, ok } from "#shared/domain/Result.js";
import type { Clock } from "#shared/domain/Clock.js";
import { ValidationError } from "#shared/domain/DomainError.js";
import { HELP_WAYS, type HelpWay, VOLUNTEER_CAUSES, type VolunteerCause, type VolunteerProfileRepository } from "../domain/VolunteerProfile.js";

export interface VolunteerProfileView {
  causes: VolunteerCause[];
  way?: HelpWay;
}

/** Caso de uso — RF-49 (Voluntariado): lo guardado, o `null` si no ha respondido nada. */
export function createGetVolunteerProfile(volunteerProfileRepository: VolunteerProfileRepository) {
  return async function getVolunteerProfile(userId: string): Promise<Result<VolunteerProfileView | null, never>> {
    const profile = await volunteerProfileRepository.findByUserId(userId.trim());
    if (!profile) return ok(null);
    return ok({ causes: [...profile.causes], ...(profile.way ? { way: profile.way } : {}) });
  };
}

/** Caso de uso — RF-49 (Voluntariado): guardar las causas (sin repetir, en el orden de la lista) y la forma de ayudar. */
export function createSaveVolunteerProfile({ volunteerProfileRepository, clock }: { volunteerProfileRepository: VolunteerProfileRepository; clock: Clock }) {
  return async function saveVolunteerProfile(input: { userId: string; causes: readonly VolunteerCause[]; way?: HelpWay }): Promise<Result<VolunteerProfileView, ValidationError>> {
    if (input.causes.some((cause) => !VOLUNTEER_CAUSES.includes(cause))) return err(new ValidationError("Unknown cause"));
    if (input.way !== undefined && !HELP_WAYS.includes(input.way)) return err(new ValidationError("Unknown way of helping"));
    const view: VolunteerProfileView = { causes: VOLUNTEER_CAUSES.filter((cause) => input.causes.includes(cause)), ...(input.way ? { way: input.way } : {}) };
    await volunteerProfileRepository.save({ userId: input.userId.trim(), ...view, updatedAt: clock.now() });
    return ok(view);
  };
}
