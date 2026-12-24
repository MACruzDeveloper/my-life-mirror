import { type Result } from "#shared/domain/Result.js";
import { ok } from "#shared/domain/Result.js";
import { type Actor, requireAdmin } from "#shared/domain/Actor.js";
import type { ForbiddenError } from "#shared/domain/DomainError.js";
import type { CatalogCategory } from "../domain/CatalogCategory.js";
import type { CatalogUsageRepository } from "../domain/CatalogUsageRepository.js";
import type { CategoryCatalogRepository } from "../domain/CategoryCatalogRepository.js";

/** `users`: las personas que la usan, sin contar a quien pregunta. Con cero, una creada se puede eliminar. */
export type CatalogListEntry = CatalogCategory & { readonly users: number };

/** Caso de uso — ADM-02. Solo admin (comprobado aquí, no solo en el endpoint). Incluye las retiradas. */
export function createListCatalog(catalog: CategoryCatalogRepository, usage: CatalogUsageRepository) {
  return async function listCatalog(actor: Actor & { id: string }): Promise<Result<CatalogListEntry[], ForbiddenError>> {
    const permission = requireAdmin(actor);
    if (!permission.ok) return permission;
    const [entries, users] = await Promise.all([catalog.findAll(), usage.countUsers(actor.id)]);
    return ok(entries.map((entry) => ({ ...entry, users: users.get(entry.id) ?? 0 })));
  };
}
