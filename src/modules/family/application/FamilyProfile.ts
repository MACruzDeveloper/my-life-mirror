import { type Result, err, ok } from "#shared/domain/Result.js";
import type { Clock } from "#shared/domain/Clock.js";
import { ValidationError } from "#shared/domain/DomainError.js";
import { CHILD_AGES, CHILDREN_ANSWERS, type ChildAge, type ChildrenAnswer, FAMILY_PETS, type FamilyPet, type FamilyProfileRepository } from "../domain/FamilyProfile.js";

export interface FamilyProfileView {
  children?: ChildrenAnswer;
  childAges: ChildAge[];
  pets: FamilyPet[];
}

/** Sin repetidos y en el orden de la lista; `undefined` si alguno no está en ella. */
function normalize<T extends string>(values: readonly T[], allowed: readonly T[]): T[] | undefined {
  if (values.some((value) => !allowed.includes(value))) return undefined;
  return allowed.filter((value) => values.includes(value));
}

/** Caso de uso — RF-49 (Familia): lo guardado, o `null` si no ha respondido nada. */
export function createGetFamilyProfile(familyProfileRepository: FamilyProfileRepository) {
  return async function getFamilyProfile(userId: string): Promise<Result<FamilyProfileView | null, never>> {
    const profile = await familyProfileRepository.findByUserId(userId.trim());
    if (!profile) return ok(null);
    return ok({ ...(profile.children ? { children: profile.children } : {}), childAges: [...profile.childAges], pets: [...profile.pets] });
  };
}

/** Caso de uso — RF-49 (Familia): guardar hijos, sus edades y las mascotas. Las edades, solo con hijos. */
export function createSaveFamilyProfile({ familyProfileRepository, clock }: { familyProfileRepository: FamilyProfileRepository; clock: Clock }) {
  return async function saveFamilyProfile(input: { userId: string; children?: ChildrenAnswer; childAges?: readonly ChildAge[]; pets?: readonly FamilyPet[] }): Promise<Result<FamilyProfileView, ValidationError>> {
    if (input.children !== undefined && !CHILDREN_ANSWERS.includes(input.children)) return err(new ValidationError("Unknown answer"));
    const ages = normalize(input.childAges ?? [], CHILD_AGES);
    const pets = normalize(input.pets ?? [], FAMILY_PETS);
    if (!ages || !pets) return err(new ValidationError("Unknown age band or pet"));
    const childAges = input.children === "yes" ? ages : [];
    const view: FamilyProfileView = { ...(input.children ? { children: input.children } : {}), childAges, pets };
    await familyProfileRepository.save({ userId: input.userId.trim(), ...view, updatedAt: clock.now() });
    return ok(view);
  };
}
