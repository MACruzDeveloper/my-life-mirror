import { type Result, err, ok } from "#shared/domain/Result.js";
import type { Clock } from "#shared/domain/Clock.js";
import { type ConsentRequiredError, type NotFoundError, ValidationError } from "#shared/domain/DomainError.js";
import type { CategoryCatalogRepository } from "#modules/categories/domain/CategoryCatalogRepository.js";
import type { CategoryRepository } from "#modules/categories/domain/CategoryRepository.js";
import { checkStorable } from "#modules/categories/application/checkStorable.js";
import { MAX_RITUAL_LABEL_LENGTH, MAX_RITUAL_STEPS, type RitualStep, type SleepRitualRepository, isRitualTime, sortAsNight } from "../domain/SleepRitual.js";

export interface SleepRitualView {
  steps: RitualStep[];
}

/** Caso de uso — RF-49 (Salud): el ritual guardado, o `null`. */
export function createGetSleepRitual(sleepRitualRepository: SleepRitualRepository) {
  return async function getSleepRitual(userId: string): Promise<Result<SleepRitualView | null, never>> {
    const ritual = await sleepRitualRepository.findByUserId(userId.trim());
    if (!ritual) return ok(null);
    return ok({ steps: ritual.steps.map((step) => ({ ...step })) });
  };
}

/** Caso de uso — RF-49 (Salud): guardar el ritual, ordenado como una noche. Solo con Salud activa. */
export function createSaveSleepRitual({ sleepRitualRepository, categoryRepository, catalog, clock }: { sleepRitualRepository: SleepRitualRepository; categoryRepository: CategoryRepository; catalog: CategoryCatalogRepository; clock: Clock }) {
  return async function saveSleepRitual(input: { userId: string; steps: readonly RitualStep[] }): Promise<Result<SleepRitualView, ValidationError | NotFoundError | ConsentRequiredError>> {
    if (input.steps.length > MAX_RITUAL_STEPS) return err(new ValidationError("Too many steps"));
    const steps = input.steps.map((step) => ({ time: step.time, label: step.label.trim() }));
    if (steps.some((step) => !isRitualTime(step.time) || step.label.length === 0 || step.label.length > MAX_RITUAL_LABEL_LENGTH)) return err(new ValidationError("Invalid step"));
    const userId = input.userId.trim();
    const storable = await checkStorable({ categoryRepository, catalog }, userId, "salud");
    if (!storable.ok) return storable;
    const sorted = sortAsNight(steps);
    await sleepRitualRepository.save({ userId, steps: sorted, updatedAt: clock.now() });
    return ok({ steps: sorted });
  };
}
