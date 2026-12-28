import { z } from "zod";
import { HOBBY_MARKS } from "#modules/hobbies/domain/HobbyMark.js";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";
import { CatalogKeyParam } from "#shared/infrastructure/http/querySchemas.js";

const MarkSchema = z.object({ hobbyKey: z.string().max(40), mark: z.enum(HOBBY_MARKS) });

/**
 * Controlador HTTP — RF-49 (Vida social), "Tus aficiones" (`/api/agenda/hobbies`;
 * comparte la función de la agenda porque no caben más): GET lista las marcas
 * propias, POST pone o cambia una ("likes" o "wantsToTry") y DELETE `?hobby=` la
 * quita. El caso de uso solo acepta aficiones del catálogo. El usuario sale
 * siempre de la sesión, nunca del cuerpo.
 */
export default sessionHandler({
  route: "/api/agenda/hobbies",
  GET: action({ summary: "Las aficiones marcadas", execute: ({ context, user }) => context.listHobbyMarks(user.id) }),
  POST: action({ summary: "Marcar una afición («me gusta» o «quiero probar»)", schema: MarkSchema, execute: ({ context, user, body }) => context.setHobbyMark({ userId: user.id, hobbyKey: body.hobbyKey, mark: body.mark }) }),
  DELETE: action({ summary: "Quitar la marca (`?hobby=`)", query: z.object({ hobby: CatalogKeyParam }), execute: ({ context, user, query }) => context.removeHobbyMark({ userId: user.id, hobbyKey: query.hobby }) }),
});
