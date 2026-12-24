import { z } from "zod";
import { logger } from "#shared/infrastructure/logger.js";
import { MAX_ID_LENGTH, MAX_TEXT_LENGTH } from "#shared/infrastructure/http/authLimits.js";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";

const UploadSchema = z.object({ categoryKey: z.string().max(MAX_ID_LENGTH), contentType: z.string().max(100) });
// Límites holgados: el caso de uso recorta y comprueba los suyos (frase 120, ruta de esa categoría).
const UpdateSchema = z.object({
  categoryKey: z.string().max(MAX_ID_LENGTH),
  page: z.object({ heroPath: z.string().max(200).optional(), heroMobilePath: z.string().max(200).optional(), icon: z.string().max(40) }).nullable().optional(),
  mediaPath: z.string().max(200).nullable().optional(),
  songPath: z.string().max(200).nullable().optional(),
  phrases: z.object({ es: z.string().max(MAX_TEXT_LENGTH).optional(), en: z.string().max(MAX_TEXT_LENGTH).optional() }).strict().optional(),
});

/**
 * Controlador HTTP — ADM-05 y ADM-06, el contenido de las páginas de categoría (`/api/admin/landings`):
 * GET lista lo cambiado, POST prepara la subida de un archivo (el navegador lo sube
 * directamente al almacén) y PATCH lo usa, vuelve al de la app, cambia la frase o publica la página de una categoría creada. Solo admin.
 */
export default sessionHandler({
  route: "/api/admin/landings",
  onDenied: (userId) => logger.warn("Acceso de administración denegado", { route: "/api/admin/landings", userId }),
  GET: action({ summary: "Lo cambiado en las páginas de categoría (ADM-05)", execute: ({ context, user }) => context.listLandingContent(user) }),
  POST: action({ summary: "Preparar la subida de un archivo: devuelve una URL firmada del almacén", schema: UploadSchema, status: 201, execute: ({ context, user, body }) => context.prepareLandingUpload(user, body) }),
  PATCH: action({
    summary: "Cambiar la cabecera, el vídeo o imagen, la canción o la frase de una página",
    schema: UpdateSchema,
    execute: ({ context, user, body: { phrases, ...body } }) => context.updateLandingContent(user, { ...body, ...(phrases ? { phrases: Object.fromEntries(Object.entries(phrases).filter((entry): entry is [string, string] => entry[1] !== undefined)) } : {}) }),
  }),
});
