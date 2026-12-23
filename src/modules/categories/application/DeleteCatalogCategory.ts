import { type Result, err, ok } from "#shared/domain/Result.js";
import { type Actor, requireAdmin } from "#shared/domain/Actor.js";
import { ConflictError, type ForbiddenError, NotFoundError } from "#shared/domain/DomainError.js";
import type { CatalogUsageRepository } from "../domain/CatalogUsageRepository.js";
import type { CategoryCatalogRepository } from "../domain/CategoryCatalogRepository.js";
import { type LandingContentRepository, type LandingFileStorage, landingFilesOf } from "../domain/LandingContent.js";

interface Dependencies {
  catalog: CategoryCatalogRepository;
  usage: CatalogUsageRepository;
  landings: LandingContentRepository;
  storage: LandingFileStorage;
}

/**
 * Caso de uso — ADM-02. Elimina del todo una categoría creada desde administración (p. ej. una prueba),
 * con su página. Solo si nadie más tiene nada guardado en ella: si no, se retira, que conserva el historial
 * (RF-12). Las estándar no se eliminan: el código depende de ellas.
 */
export function createDeleteCatalogCategory({ catalog, usage, landings, storage }: Dependencies) {
  return async function deleteCatalogCategory(actor: Actor & { id: string }, categoryId: string): Promise<Result<void, ForbiddenError | NotFoundError | ConflictError>> {
    const permission = requireAdmin(actor);
    if (!permission.ok) return permission;

    const entry = (await catalog.findAll()).find((candidate) => candidate.id === categoryId);
    if (!entry) return err(new NotFoundError("Category not found"));
    if (entry.key) return err(new ConflictError("Standard categories cannot be deleted"));

    const content = await landings.findByCategory(categoryId);
    if (!(await usage.deleteIfUnused(categoryId, actor.id))) return err(new ConflictError("Someone is using this category"));
    // Ya no existe: si falla un archivo queda suelto en el almacén, sin que nadie lo vea.
    await Promise.allSettled((content ? landingFilesOf(content) : []).map((path) => storage.delete(path)));
    return ok(undefined);
  };
}
