import { ok } from "#shared/domain/Result.js";
import { publicReadHandler } from "#shared/infrastructure/http/publicReadHandler.js";

/**
 * GET /api/categories/translations — RNF-10. El texto de cada categoría del
 * catálogo en cada idioma (también las retiradas: el historial las nombra),
 * para que la interfaz nombre las categorías por su `catalogId`. Es el
 * catálogo común, no datos personales: público (UX-15).
 */
export default publicReadHandler({
  route: "/api/categories/translations",
  summary: "El nombre y la descripción de cada categoría del catálogo, en cada idioma",
  execute: async ({ context }) => ok(await context.listCatalogLabels()),
});
