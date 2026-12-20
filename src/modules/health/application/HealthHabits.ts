import { type Result, err, ok } from "#shared/domain/Result.js";
import type { Clock } from "#shared/domain/Clock.js";
import { type ConsentRequiredError, type NotFoundError, ValidationError } from "#shared/domain/DomainError.js";
import type { CategoryCatalogRepository } from "#modules/categories/domain/CategoryCatalogRepository.js";
import type { CategoryRepository } from "#modules/categories/domain/CategoryRepository.js";
import { checkStorable } from "#modules/categories/application/checkStorable.js";
import { HEALTH_HABITS, type HabitKind, type HealthHabitsRepository } from "../domain/HealthHabits.js";

export interface HealthHabitsView {
  doing: string[];
  changing: string[];
}

/** Caso de uso — RF-49 (Salud): lo guardado, o `null` si no ha respondido nada. */
export function createGetHealthHabits(healthHabitsRepository: HealthHabitsRepository) {
  return async function getHealthHabits(userId: string): Promise<Result<HealthHabitsView | null, never>> {
    const habits = await healthHabitsRepository.findByUserId(userId.trim());
    if (!habits) return ok(null);
    return ok({ doing: [...habits.doing], changing: [...habits.changing] });
  };
}

/** Las claves de un tipo, en el orden del catálogo y sin repetidos; `undefined` si alguna no es de ese tipo. */
function ofKind(keys: readonly string[], kind: HabitKind): string[] | undefined {
  const valid = HEALTH_HABITS.filter((habit) => habit.kind === kind).map((habit) => habit.key);
  if (keys.some((key) => !valid.includes(key))) return undefined;
  return valid.filter((key) => keys.includes(key));
}

/** Caso de uso — RF-49 (Salud): guardar los hábitos. Solo con Salud activa (sensible: activarla pide el consentimiento). */
export function createSaveHealthHabits({ healthHabitsRepository, categoryRepository, catalog, clock }: { healthHabitsRepository: HealthHabitsRepository; categoryRepository: CategoryRepository; catalog: CategoryCatalogRepository; clock: Clock }) {
  return async function saveHealthHabits(input: { userId: string; doing: readonly string[]; changing: readonly string[] }): Promise<Result<HealthHabitsView, ValidationError | NotFoundError | ConsentRequiredError>> {
    const doing = ofKind(input.doing, "good");
    const changing = ofKind(input.changing, "change");
    if (!doing || !changing) return err(new ValidationError("Unknown habit"));
    const userId = input.userId.trim();
    const storable = await checkStorable({ categoryRepository, catalog }, userId, "salud");
    if (!storable.ok) return storable;
    await healthHabitsRepository.save({ userId, doing, changing, updatedAt: clock.now() });
    return ok({ doing, changing });
  };
}
