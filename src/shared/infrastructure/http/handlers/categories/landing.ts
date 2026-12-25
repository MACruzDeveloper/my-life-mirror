import { publicReadHandler } from "#shared/infrastructure/http/publicReadHandler.js";

/**
 * Controlador HTTP — RF-49 / ADM-05: lo que administración ha cambiado en la página de
 * una categoría (`/api/categories/landing?category=`). Público (UX-15): es contenido común, el mismo para todos.
 */
export default publicReadHandler({
  route: "/api/categories/landing",
  summary: "Lo que administración ha cambiado en la página de una categoría (`?category=`)",
  execute: ({ context, query }) => context.getLandingContent(query.get("category") ?? ""),
});
