import { type Result, err, ok } from "#shared/domain/Result.js";
import type { Clock } from "#shared/domain/Clock.js";
import { ValidationError } from "#shared/domain/DomainError.js";
import { DREAM_JOBS, FUTURE_DIRECTIONS, type FutureDirection, type FuturePlan, type Horizon, HORIZONS, MAX_FUTURE_NOTE_LENGTH, WORK_STATUSES, type WorkProfileRepository, type WorkStatus } from "../domain/WorkProfile.js";

export interface WorkProfileView {
  status?: WorkStatus;
  future: Partial<Record<Horizon, FuturePlan>>;
  dreamJob?: string;
}

/** Caso de uso — RF-49 (Trabajo): lo guardado, o `null` si no ha respondido nada. */
export function createGetWorkProfile(workProfileRepository: WorkProfileRepository) {
  return async function getWorkProfile(userId: string): Promise<Result<WorkProfileView | null, never>> {
    const profile = await workProfileRepository.findByUserId(userId.trim());
    if (!profile) return ok(null);
    return ok({ ...(profile.status ? { status: profile.status } : {}), future: { ...profile.future }, ...(profile.dreamJob ? { dreamJob: profile.dreamJob } : {}) });
  };
}

/** Los plazos limpios: notas recortadas (vacías, fuera) y sin plazos vacíos; `undefined` si algo no vale. */
function cleanFuture(future: Readonly<Record<string, { direction?: string; note?: string } | undefined>>): Partial<Record<Horizon, FuturePlan>> | undefined {
  const clean: Partial<Record<Horizon, FuturePlan>> = {};
  for (const [horizon, plan] of Object.entries(future)) {
    if (!HORIZONS.includes(horizon as Horizon)) return undefined;
    if (plan === undefined) continue;
    if (plan.direction !== undefined && !FUTURE_DIRECTIONS.includes(plan.direction as FutureDirection)) return undefined;
    const note = plan.note?.trim() ?? "";
    if (note.length > MAX_FUTURE_NOTE_LENGTH) return undefined;
    if (plan.direction === undefined && note === "") continue;
    clean[horizon as Horizon] = { ...(plan.direction ? { direction: plan.direction as FutureDirection } : {}), ...(note ? { note } : {}) };
  }
  return clean;
}

/** Caso de uso — RF-49 (Trabajo): guardar la situación, dónde se ve y el trabajo soñado. No es sensible: se guarda siempre. */
export function createSaveWorkProfile({ workProfileRepository, clock }: { workProfileRepository: WorkProfileRepository; clock: Clock }) {
  return async function saveWorkProfile(input: { userId: string; status?: WorkStatus; future: Readonly<Record<string, { direction?: string; note?: string } | undefined>>; dreamJob?: string }): Promise<Result<WorkProfileView, ValidationError>> {
    if (input.status !== undefined && !WORK_STATUSES.includes(input.status)) return err(new ValidationError("Unknown status"));
    if (input.dreamJob !== undefined && !DREAM_JOBS.some((job) => job.key === input.dreamJob)) return err(new ValidationError("Unknown dream job"));
    const future = cleanFuture(input.future);
    if (!future) return err(new ValidationError("Invalid future plans"));
    const view: WorkProfileView = { ...(input.status ? { status: input.status } : {}), future, ...(input.dreamJob ? { dreamJob: input.dreamJob } : {}) };
    await workProfileRepository.save({ userId: input.userId.trim(), ...view, updatedAt: clock.now() });
    return ok(view);
  };
}
