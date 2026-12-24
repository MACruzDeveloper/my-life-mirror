import { z } from "zod";
import { logger } from "#shared/infrastructure/logger.js";
import { MAX_ID_LENGTH, MAX_NAME_LENGTH, MAX_TEXT_LENGTH } from "#shared/infrastructure/http/authLimits.js";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";

// Un texto por idioma; el caso de uso comprueba que estén todos los soportados (RNF-10).
const AddSchema = z.object({
  translations: z.record(z.string().max(MAX_ID_LENGTH), z.object({ name: z.string().max(MAX_NAME_LENGTH), description: z.string().max(MAX_TEXT_LENGTH) })),
  isSensitiveData: z.boolean(),
});

const DeleteSchema = z.object({ categoryId: z.string().max(MAX_ID_LENGTH) });

/**
 * Controlador HTTP — ADM-02. GET lista el catálogo, POST añade una
 * categoría y DELETE elimina una creada aquí que no use nadie.
 * Solo admin: 401 sin sesión, 403 si el rol no basta (el rol sale de la
 * sesión verificada en el servidor y los casos de uso lo comprueban otra vez).
 */
export default sessionHandler({
  route: "/api/admin/categories",
  onDenied: (userId) => logger.warn("Acceso de administración denegado", { route: "/api/admin/categories", userId }),
  GET: action({ summary: "El catálogo de categorías, con cuántas personas usa cada una (ADM-02)", execute: ({ context, user }) => context.listCatalog(user) }),
  POST: action({ summary: "Añadir una categoría al catálogo, con su texto en cada idioma", schema: AddSchema, status: 201, execute: ({ context, user, body }) => context.addCatalogCategory(user, body as Parameters<typeof context.addCatalogCategory>[1]) }),
  DELETE: action({ summary: "Eliminar una categoría creada desde el panel, si nadie la usa (ADM-02)", schema: DeleteSchema, execute: ({ context, user, body }) => context.deleteCatalogCategory(user, body.categoryId) }),
});
