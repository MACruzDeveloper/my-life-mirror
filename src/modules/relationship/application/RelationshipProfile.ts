import { type Result, err, ok } from "#shared/domain/Result.js";
import type { Clock } from "#shared/domain/Clock.js";
import { type ConsentRequiredError, type NotFoundError, ValidationError } from "#shared/domain/DomainError.js";
import type { CategoryCatalogRepository } from "#modules/categories/domain/CategoryCatalogRepository.js";
import type { CategoryRepository } from "#modules/categories/domain/CategoryRepository.js";
import { checkStorable } from "#modules/categories/application/checkStorable.js";
import { MIN_SINCE_YEAR, RELATIONSHIP_STATUSES, type RelationshipProfileRepository, type RelationshipStatus } from "../domain/RelationshipProfile.js";

export interface RelationshipProfileView {
  status: RelationshipStatus;
  sinceYear?: number;
}

/** Caso de uso — RF-49 (Pareja): la situación guardada, o `null` si no ha respondido. */
export function createGetRelationshipProfile(relationshipProfileRepository: RelationshipProfileRepository) {
  return async function getRelationshipProfile(userId: string): Promise<Result<RelationshipProfileView | null, never>> {
    const profile = await relationshipProfileRepository.findByUserId(userId.trim());
    if (!profile) return ok(null);
    return ok({ status: profile.status, ...(profile.sinceYear !== undefined ? { sinceYear: profile.sinceYear } : {}) });
  };
}

/**
 * Caso de uso — RF-49 (Pareja): guardar la situación. Solo con Pareja activa
 * (sensible: activarla pide el consentimiento). El año, solo con pareja.
 */
export function createSaveRelationshipProfile({
  relationshipProfileRepository,
  categoryRepository,
  catalog,
  clock,
}: {
  relationshipProfileRepository: RelationshipProfileRepository;
  categoryRepository: CategoryRepository;
  catalog: CategoryCatalogRepository;
  clock: Clock;
}) {
  return async function saveRelationshipProfile(input: { userId: string; status: RelationshipStatus; sinceYear?: number }): Promise<Result<RelationshipProfileView, ValidationError | NotFoundError | ConsentRequiredError>> {
    if (!RELATIONSHIP_STATUSES.includes(input.status)) return err(new ValidationError("Unknown status"));
    const now = clock.now();
    const sinceYear = input.status === "partnered" ? input.sinceYear : undefined;
    if (sinceYear !== undefined && (!Number.isInteger(sinceYear) || sinceYear < MIN_SINCE_YEAR || sinceYear > now.getUTCFullYear())) return err(new ValidationError("Impossible year"));
    const userId = input.userId.trim();
    const storable = await checkStorable({ categoryRepository, catalog }, userId, "pareja");
    if (!storable.ok) return storable;
    await relationshipProfileRepository.save({ userId, status: input.status, ...(sinceYear !== undefined ? { sinceYear } : {}), updatedAt: now });
    return ok({ status: input.status, ...(sinceYear !== undefined ? { sinceYear } : {}) });
  };
}
