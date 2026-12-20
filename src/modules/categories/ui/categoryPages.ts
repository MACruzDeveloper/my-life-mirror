/**
 * RF-49: las categorías del catálogo con su propia página, por su clave estable:
 * todas las estándar. Las creadas desde el panel no tienen clave ni página, y
 * salen en "Categorías" como "Próximamente".
 */
export const CATEGORY_PAGES = ["economia", "vidaSocial", "pareja", "deporte", "aventura", "espiritualidad", "familia", "salud", "tecnologia", "formacion", "voluntariado", "trabajo"] as const;
export type CategoryPageKey = (typeof CATEGORY_PAGES)[number];

export function hasCategoryPage(key: string | undefined): key is CategoryPageKey {
  return key !== undefined && (CATEGORY_PAGES as readonly string[]).includes(key);
}
