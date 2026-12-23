import type { Locale } from "#shared/domain/locales.js";
import type { CategoryText } from "../domain/CatalogCategory.js";
import type { CategoryCatalogRepository } from "../domain/CategoryCatalogRepository.js";
import type { LandingContentRepository } from "../domain/LandingContent.js";
import type { LandingIcon } from "../domain/landingIcons.js";

export interface CatalogLabel {
  catalogId: string;
  key?: string;
  /** RF-45: fuera de la IA (la interfaz no ofrece sugerencias en ella). */
  aiExcluded?: boolean;
  /** Retirada (ADM-02): no se ofrece, pero el historial la nombra. */
  retired?: boolean;
  /** ADM-06: creada desde administración y con su página publicada. Las estándar la traen en la app. */
  page?: { icon: LandingIcon };
  translations: Partial<Record<Locale, CategoryText>>;
}

/**
 * Caso de uso de solo lectura — RNF-10. El texto de cada categoría del
 * catálogo en cada idioma, para que la interfaz nombre las categorías por su
 * `catalogId`. Incluye las retiradas: el historial todavía las nombra. No es
 * un dato personal (es el catálogo común), así que basta con tener sesión.
 */
export function createListCatalogLabels(catalog: CategoryCatalogRepository, landings: Pick<LandingContentRepository, "findAll">) {
  return async function listCatalogLabels(): Promise<CatalogLabel[]> {
    const [entries, contents] = await Promise.all([catalog.findAll(), landings.findAll()]);
    const icons = new Map(contents.flatMap(({ categoryKey, page }) => (page ? [[categoryKey, page.icon] as const] : [])));
    const pageOf = (icon: LandingIcon | undefined) => (icon ? { page: { icon } } : {});
    return entries.map((entry) => ({
      catalogId: entry.id,
      ...(entry.key ? { key: entry.key } : {}),
      ...(entry.retiredAt ? {} : pageOf(icons.get(entry.id))),
      ...(entry.aiExcluded ? { aiExcluded: true } : {}),
      // Retirada: no se ofrece (p. ej. en Categorías), pero el historial la sigue nombrando.
      ...(entry.retiredAt ? { retired: true } : {}),
      translations: entry.translations,
    }));
  };
}
