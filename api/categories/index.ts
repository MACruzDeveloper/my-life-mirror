import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";

/**
 * Controlador HTTP — RF-06. Devuelve la lista de categorías del usuario,
 * sembrando el catálogo estándar la primera vez (ver ListCategories).
 */
export default sessionHandler({
  route: "/api/categories",
  GET: action({ summary: "Las categorías propias (la primera vez, siembra las estándar)", execute: ({ context, user }) => context.listCategories(user.id) }),
});
