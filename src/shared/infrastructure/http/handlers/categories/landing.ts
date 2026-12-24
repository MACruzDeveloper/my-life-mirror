import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";

/**
 * Controlador HTTP — RF-49 / ADM-05: lo que administración ha cambiado en la página de
 * una categoría (`/api/categories/landing?category=`). Con sesión, como el resto de la página.
 */
export default sessionHandler({
  route: "/api/categories/landing",
  GET: action({ summary: "Lo que administración ha cambiado en la página de una categoría (`?category=`)", execute: ({ context, query }) => context.getLandingContent(query.get("category") ?? "") }),
});
