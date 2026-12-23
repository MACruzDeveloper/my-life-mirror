import { STANDARD_CATEGORIES } from "../domain/standardCategories.js";
import type { CategoryCatalogRepository } from "../domain/CategoryCatalogRepository.js";

/** Las categorías con página: una estándar, por su clave, o una creada desde administración (ADM-06), por su id del catálogo, si no está retirada. */
export async function isPageCategory(key: string, catalog: CategoryCatalogRepository): Promise<boolean> {
  return STANDARD_CATEGORIES.some((category) => category.key === key) || (await catalog.findAll()).some((entry) => entry.id === key && !entry.key && !entry.retiredAt);
}
