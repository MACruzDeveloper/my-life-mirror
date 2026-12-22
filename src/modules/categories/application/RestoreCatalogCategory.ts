import { type Result, err, ok } from "#shared/domain/Result.js";
import { type Actor, requireAdmin } from "#shared/domain/Actor.js";
import { type ForbiddenError, NotFoundError } from "#shared/domain/DomainError.js";
import type { CategoryCatalogRepository } from "../domain/CategoryCatalogRepository.js";

/**
 * Caso de uso — ADM-02. Recupera una categoría retirada: vuelve al catálogo y cada persona
 * la ve otra vez sin activar, con su historial intacto (la copia y sus notas no se borraron).
 * No la activa para nadie: cada cual decide. Repetible.
 */
export function createRestoreCatalogCategory(catalog: CategoryCatalogRepository) {
  return async function restoreCatalogCategory(actor: Actor, categoryId: string): Promise<Result<void, ForbiddenError | NotFoundError>> {
    const permission = requireAdmin(actor);
    if (!permission.ok) return permission;

    const entry = (await catalog.findAll()).find((candidate) => candidate.id === categoryId);
    if (!entry) return err(new NotFoundError("Category not found"));
    if (entry.retiredAt) await catalog.save({ ...entry, retiredAt: undefined });
    return ok(undefined);
  };
}
