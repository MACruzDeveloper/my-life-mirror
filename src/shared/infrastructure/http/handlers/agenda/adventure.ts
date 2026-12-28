import { z } from "zod";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";
import { CatalogKeyParam } from "#shared/infrastructure/http/querySchemas.js";

const WishSchema = z.object({ activityKey: z.string().max(40) });

/**
 * Controlador HTTP — RF-49 (Aventura), "Quiero probarlo" (`/api/agenda/adventure`;
 * comparte la función de la agenda porque no caben más): GET lista las claves
 * propias, POST marca una y DELETE `?activity=` la quita. El caso de uso solo
 * acepta claves del catálogo. El usuario sale siempre de la sesión, nunca del cuerpo.
 */
export default sessionHandler({
  route: "/api/agenda/adventure",
  GET: action({ summary: "Las actividades marcadas como «Quiero probarlo»", execute: ({ context, user }) => context.listAdventureWishes(user.id) }),
  POST: action({ summary: "Marcar una actividad del catálogo", schema: WishSchema, status: 201, execute: ({ context, user, body }) => context.addAdventureWish({ userId: user.id, activityKey: body.activityKey }) }),
  DELETE: action({ summary: "Quitar la marca (`?activity=`)", query: z.object({ activity: CatalogKeyParam }), execute: ({ context, user, query }) => context.removeAdventureWish({ userId: user.id, activityKey: query.activity }) }),
});
