import { z } from "zod";
import { publicReadHandler } from "#shared/infrastructure/http/publicReadHandler.js";
import { CategoryKeyParam, LocaleParam } from "#shared/infrastructure/http/querySchemas.js";

/**
 * Controlador HTTP — RF-49 / ADM-04: los vídeos y podcasts de inspiración de la página
 * de una categoría (`/api/categories/videos?category=&locale=`), en ese idioma o,
 * si no hay ninguno, en otro. Público (UX-15): es contenido común, el mismo para todos.
 */
export default publicReadHandler({
  route: "/api/categories/videos",
  summary: "Los vídeos y podcasts de una página (`?category=&locale=`)",
  query: z.object({ category: CategoryKeyParam, locale: LocaleParam }),
  execute: ({ context, query }) => context.listInspirationVideos({ categoryKey: query.category, locale: query.locale }),
});
