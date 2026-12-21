import type { CatalogLabelDto } from "./queries";

/**
 * RF-49: las categorías del catálogo con su propia página, por su clave estable:
 * todas las estándar. Las creadas desde el panel no tienen clave: su página
 * depende de lo que publique administración (ver `categoryPageKey`).
 */
export const CATEGORY_PAGES = ["economia", "vidaSocial", "pareja", "deporte", "aventura", "espiritualidad", "familia", "salud", "tecnologia", "formacion", "voluntariado", "trabajo"] as const;
export type CategoryPageKey = (typeof CATEGORY_PAGES)[number];

export function hasCategoryPage(key: string | undefined): key is CategoryPageKey {
  return key !== undefined && (CATEGORY_PAGES as readonly string[]).includes(key);
}

/**
 * Lo que va en la dirección de la página de una categoría (`/categorias/<esto>`): la clave de una
 * estándar o, en una creada desde administración con su página publicada (ADM-06), su id del
 * catálogo. Sin página, `undefined`: sale como "Próximamente".
 */
export function categoryPageKey({ key, catalogId, page, retired }: Pick<CatalogLabelDto, "key" | "catalogId" | "page" | "retired">): string | undefined {
  if (hasCategoryPage(key)) return key;
  return page && !retired ? catalogId : undefined;
}
