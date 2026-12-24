import { type Result, err, ok } from "#shared/domain/Result.js";
import { ConsentRequiredError, NotFoundError } from "#shared/domain/DomainError.js";
import type { CategoryCatalogRepository } from "../domain/CategoryCatalogRepository.js";
import type { CategoryRepository } from "../domain/CategoryRepository.js";

/**
 * Si se puede guardar algo en esa categoría: siempre en las normales; en una
 * sensible (RGPD art. 9), solo con ella activa, porque activarla es lo que pide
 * el consentimiento (RF-04). Lo usan los favoritos y la situación de Pareja.
 */
export async function checkStorable(
  { categoryRepository, catalog }: { categoryRepository: CategoryRepository; catalog: CategoryCatalogRepository },
  userId: string,
  categoryKey: string,
): Promise<Result<true, NotFoundError | ConsentRequiredError>> {
  const entry = (await catalog.findAll()).find((category) => category.key === categoryKey);
  if (!entry) return err(new NotFoundError("Category not found"));
  if (!entry.isSensitiveData) return ok(true);
  const own = (await categoryRepository.findByUserId(userId)).find((category) => category.catalogId === entry.id);
  return own?.status === "active" ? ok(true) : err(new ConsentRequiredError("The category must be active to store anything in it"));
}
