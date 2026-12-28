import { z } from "zod";
import { publicReadHandler } from "#shared/infrastructure/http/publicReadHandler.js";
import { CategoryKeyParam } from "#shared/infrastructure/http/querySchemas.js";

/**
 * Controlador HTTP — RF-49 / ADM-05: lo que administración ha cambiado en la página de
 * una categoría (`/api/categories/landing?category=`). Público (UX-15): es contenido común, el mismo para todos.
 */
export default publicReadHandler({
  route: "/api/categories/landing",
  summary: "Lo que administración ha cambiado en la página de una categoría (`?category=`)",
  query: z.object({ category: CategoryKeyParam }),
  execute: ({ context, query }) => context.getLandingContent(query.category),
});
