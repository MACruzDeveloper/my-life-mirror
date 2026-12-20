import { type Result, err, ok } from "#shared/domain/Result.js";
import type { Clock } from "#shared/domain/Clock.js";
import { ValidationError } from "#shared/domain/DomainError.js";
import { isHobbyKey } from "../domain/Hobby.js";
import { HOBBY_MARKS, type HobbyMarkKind, type HobbyMarkRepository } from "../domain/HobbyMark.js";

export interface HobbyMarkView {
  hobbyKey: string;
  mark: HobbyMarkKind;
}

/** Caso de uso — RF-49 (Vida social): las aficiones marcadas, en el orden en que se marcaron. */
export function createListHobbyMarks(hobbyMarkRepository: HobbyMarkRepository) {
  return async function listHobbyMarks(userId: string): Promise<Result<HobbyMarkView[], never>> {
    const marks = await hobbyMarkRepository.findByUserId(userId.trim());
    return ok([...marks].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()).map(({ hobbyKey, mark }) => ({ hobbyKey, mark })));
  };
}

/** Caso de uso — RF-49 (Vida social): marcar "Me gusta" o "Quiero probar". Solo aficiones del catálogo; una marca por afición. */
export function createSetHobbyMark({ hobbyMarkRepository, clock }: { hobbyMarkRepository: HobbyMarkRepository; clock: Clock }) {
  return async function setHobbyMark({ userId, hobbyKey, mark }: { userId: string; hobbyKey: string; mark: HobbyMarkKind }): Promise<Result<HobbyMarkView, ValidationError>> {
    if (!isHobbyKey(hobbyKey)) return err(new ValidationError("Unknown hobby"));
    if (!HOBBY_MARKS.includes(mark)) return err(new ValidationError("Unknown mark"));
    await hobbyMarkRepository.save({ userId: userId.trim(), hobbyKey, mark, createdAt: clock.now() });
    return ok({ hobbyKey, mark });
  };
}

/** Caso de uso — RF-49 (Vida social): quitar la marca. Repetible. */
export function createRemoveHobbyMark(hobbyMarkRepository: HobbyMarkRepository) {
  return async function removeHobbyMark({ userId, hobbyKey }: { userId: string; hobbyKey: string }): Promise<Result<{ deleted: true }, ValidationError>> {
    if (!isHobbyKey(hobbyKey)) return err(new ValidationError("Unknown hobby"));
    await hobbyMarkRepository.remove(userId.trim(), hobbyKey);
    return ok({ deleted: true });
  };
}
