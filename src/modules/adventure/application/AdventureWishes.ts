import { type Result, err, ok } from "#shared/domain/Result.js";
import type { Clock } from "#shared/domain/Clock.js";
import { ValidationError } from "#shared/domain/DomainError.js";
import { isAdventureActivityKey } from "../domain/AdventureActivity.js";
import type { AdventureWishRepository } from "../domain/AdventureWish.js";

export interface AdventureWishInput {
  userId: string;
  activityKey: string;
}

/** Caso de uso — RF-49 (Aventura): las claves marcadas como "Quiero probarlo", en el orden en que se marcaron. */
export function createListAdventureWishes(adventureWishRepository: AdventureWishRepository) {
  return async function listAdventureWishes(userId: string): Promise<Result<string[], never>> {
    const wishes = await adventureWishRepository.findByUserId(userId.trim());
    return ok([...wishes].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()).map((wish) => wish.activityKey));
  };
}

/** Caso de uso — RF-49 (Aventura): marcar "Quiero probarlo". Solo actividades del catálogo; marcar dos veces deja una. */
export function createAddAdventureWish({ adventureWishRepository, clock }: { adventureWishRepository: AdventureWishRepository; clock: Clock }) {
  return async function addAdventureWish({ userId, activityKey }: AdventureWishInput): Promise<Result<{ activityKey: string }, ValidationError>> {
    if (!isAdventureActivityKey(activityKey)) return err(new ValidationError("Unknown activity"));
    await adventureWishRepository.add({ userId: userId.trim(), activityKey, createdAt: clock.now() });
    return ok({ activityKey });
  };
}

/** Caso de uso — RF-49 (Aventura): quitar la marca. Repetible. */
export function createRemoveAdventureWish(adventureWishRepository: AdventureWishRepository) {
  return async function removeAdventureWish({ userId, activityKey }: AdventureWishInput): Promise<Result<{ deleted: true }, ValidationError>> {
    if (!isAdventureActivityKey(activityKey)) return err(new ValidationError("Unknown activity"));
    await adventureWishRepository.remove(userId.trim(), activityKey);
    return ok({ deleted: true });
  };
}
