import { z } from "zod";
import { ok } from "#shared/domain/Result.js";
import { MAX_ID_LENGTH } from "#shared/infrastructure/http/authLimits.js";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";
import { IdQuery } from "#shared/infrastructure/http/querySchemas.js";
import { FAVORITE_KINDS, MAX_FAVORITE_NAME_LENGTH } from "#modules/agenda/domain/Favorite.js";

const AddFavoriteSchema = z.object({
  categoryKey: z.string().max(40),
  kind: z.enum(FAVORITE_KINDS),
  /** El caso de uso recorta espacios y comprueba la longitud de nuevo. */
  name: z.string().max(MAX_FAVORITE_NAME_LENGTH + 20),
  everyDays: z.number().int().optional(),
});
const SetLastMetSchema = z.object({
  id: z.string().max(MAX_ID_LENGTH),
  /** Día "AAAA-MM-DD"; `null` lo quita. */
  lastMetOn: z.string().max(10).nullable(),
});

/**
 * Controlador HTTP — RF-49, los favoritos de las páginas de categoría
 * (`/api/agenda/favorites`): GET lista los propios, POST añade uno, PATCH apunta
 * "Hemos quedado" o "Hecho hoy" y DELETE `?id=` borra uno suyo. En una categoría
 * sensible sin activar, POST y PATCH responden 409 (falta el consentimiento). El usuario sale siempre de la sesión, nunca del cuerpo.
 */
export default sessionHandler({
  route: "/api/agenda/favorites",
  GET: action({ summary: "Los favoritos de las páginas de categoría", execute: ({ context, user }) => context.listFavorites(user.id) }),
  POST: action({ summary: "Añadir un favorito", schema: AddFavoriteSchema, status: 201, execute: ({ context, user, body }) => context.addFavorite({ userId: user.id, ...body }) }),
  PATCH: action({ summary: "Apuntar «Hemos quedado» o «Hecho hoy»", schema: SetLastMetSchema, execute: ({ context, user, body }) => context.setLastMet({ userId: user.id, favoriteId: body.id, lastMetOn: body.lastMetOn }) }),
  DELETE: action({
    summary: "Borrar un favorito (`?id=`)",
    query: IdQuery,
    execute: async ({ context, user, query }) => {
      const result = await context.deleteFavorite({ userId: user.id, favoriteId: query.id });
      return result.ok ? ok({ deleted: true }) : result;
    },
  }),
});
