import { z } from "zod";
import { RELATIONSHIP_STATUSES } from "#modules/relationship/domain/RelationshipProfile.js";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";

const ProfileSchema = z.object({ status: z.enum(RELATIONSHIP_STATUSES), sinceYear: z.number().int().optional() });

/**
 * Controlador HTTP — RF-49 (Pareja), "Tu situación" (`/api/agenda/relationship`;
 * comparte la función de la agenda porque no caben más): GET la devuelve (o
 * `null`) y POST la guarda, solo con Pareja activa (409 si no). El usuario sale
 * siempre de la sesión, nunca del cuerpo.
 */
export default sessionHandler({
  route: "/api/agenda/relationship",
  GET: action({ summary: "«Tu situación» en Pareja (o null)", execute: ({ context, user }) => context.getRelationshipProfile(user.id) }),
  POST: action({ summary: "Guardar «Tu situación» (solo con Pareja activa; si no, 409)", schema: ProfileSchema, execute: ({ context, user, body }) => context.saveRelationshipProfile({ userId: user.id, status: body.status, ...(body.sinceYear !== undefined ? { sinceYear: body.sinceYear } : {}) }) }),
});
