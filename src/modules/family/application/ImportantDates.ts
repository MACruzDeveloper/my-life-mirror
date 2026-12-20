import { randomUUID } from "node:crypto";
import { type Result, err, ok } from "#shared/domain/Result.js";
import type { Clock } from "#shared/domain/Clock.js";
import { NotFoundError, ValidationError } from "#shared/domain/DomainError.js";
import { IMPORTANT_DATE_KINDS, type ImportantDate, type ImportantDateKind, type ImportantDateRepository, MAX_IMPORTANT_DATE_TITLE_LENGTH, MAX_IMPORTANT_DATES, isValidDayOfYear } from "../domain/ImportantDate.js";

/** Lo que ve la interfaz: sin el usuario, que ya se sabe. */
export type ImportantDateView = Pick<ImportantDate, "id" | "title" | "kind" | "month" | "day">;

function toView({ id, title, kind, month, day }: ImportantDate): ImportantDateView {
  return { id, title, kind, month, day };
}

/** Caso de uso — RF-49 (Familia): guardar una fecha que vuelve cada año. */
export function createAddImportantDate({ importantDateRepository, clock }: { importantDateRepository: ImportantDateRepository; clock: Clock }) {
  return async function addImportantDate(input: { userId: string; title: string; kind: ImportantDateKind; month: number; day: number }): Promise<Result<ImportantDateView, ValidationError>> {
    const userId = input.userId.trim();
    const title = input.title.trim();
    if (title.length === 0 || title.length > MAX_IMPORTANT_DATE_TITLE_LENGTH) return err(new ValidationError(`Title must be 1-${MAX_IMPORTANT_DATE_TITLE_LENGTH} characters`));
    if (!IMPORTANT_DATE_KINDS.includes(input.kind)) return err(new ValidationError("Unknown kind"));
    if (!isValidDayOfYear(input.month, input.day)) return err(new ValidationError("Impossible day"));
    if ((await importantDateRepository.findByUserId(userId)).length >= MAX_IMPORTANT_DATES) return err(new ValidationError("Too many dates"));
    const date: ImportantDate = { id: randomUUID(), userId, title, kind: input.kind, month: input.month, day: input.day, createdAt: clock.now() };
    await importantDateRepository.save(date);
    return ok(toView(date));
  };
}

/** Caso de uso — RF-49 (Familia): las fechas propias, por mes y día (la interfaz las ordena desde hoy). */
export function createListImportantDates(importantDateRepository: ImportantDateRepository) {
  return async function listImportantDates(userId: string): Promise<Result<ImportantDateView[], never>> {
    const dates = await importantDateRepository.findByUserId(userId.trim());
    return ok(dates.sort((a, b) => a.month - b.month || a.day - b.day || a.createdAt.getTime() - b.createdAt.getTime()).map(toView));
  };
}

/** Caso de uso — RF-49 (Familia): borrar una fecha propia. */
export function createDeleteImportantDate(importantDateRepository: ImportantDateRepository) {
  return async function deleteImportantDate(input: { userId: string; dateId: string }): Promise<Result<void, NotFoundError>> {
    return (await importantDateRepository.delete(input.userId.trim(), input.dateId.trim())) ? ok(undefined) : err(new NotFoundError("Date not found"));
  };
}
