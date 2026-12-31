import { type Result, err, ok } from "#shared/domain/Result.js";
import { NotFoundError, ValidationError } from "#shared/domain/DomainError.js";
import type { Clock } from "#shared/domain/Clock.js";
import { type RetentionMonths, type RetentionSettings, isRetentionMonths } from "../domain/DataRetention.js";
import type { DataRetentionRepository } from "../domain/DataRetentionRepository.js";

/** Caso de uso — SEC-07: el plazo de caducidad de la persona (en *Privacidad y datos*). */
export function createGetDataRetention(dataRetentionRepository: DataRetentionRepository) {
  return async function getDataRetention(userId: string): Promise<Result<RetentionSettings, NotFoundError>> {
    const settings = await dataRetentionRepository.getSettings(userId);
    return settings ? ok(settings) : err(new NotFoundError("Profile not found"));
  };
}

/**
 * Caso de uso — SEC-07: cambiar el plazo. Uno más corto no borra nada en el momento: lo que queda
 * fuera se borra en el siguiente borrado diario, después del aviso de la campana.
 */
export function createSetDataRetention(dataRetentionRepository: DataRetentionRepository) {
  return async function setDataRetention(input: { userId: string; months: RetentionMonths | null }): Promise<Result<{ months: RetentionMonths | null }, NotFoundError | ValidationError>> {
    if (input.months !== null && !isRetentionMonths(input.months)) return err(new ValidationError("Unknown retention period"));
    const saved = await dataRetentionRepository.setMonths(input.userId, input.months);
    return saved ? ok({ months: input.months }) : err(new NotFoundError("Profile not found"));
  };
}

/** Caso de uso — SEC-07: apunta la última actividad al comprobar la sesión, como mucho una vez al día (para no escribir en cada pantalla). */
export function createRecordActivity({ dataRetentionRepository, clock }: { dataRetentionRepository: DataRetentionRepository; clock: Clock }) {
  return async function recordActivity(userId: string): Promise<void> {
    const now = clock.now();
    await dataRetentionRepository.recordActivity(userId, now, new Date(now.getTime() - 86_400_000));
  };
}
