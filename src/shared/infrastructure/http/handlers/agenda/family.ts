import { z } from "zod";
import { CHILD_AGES, CHILDREN_ANSWERS, FAMILY_PETS } from "#modules/family/domain/FamilyProfile.js";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";

const ProfileSchema = z.object({
  children: z.enum(CHILDREN_ANSWERS).optional(),
  childAges: z.array(z.enum(CHILD_AGES)).max(CHILD_AGES.length).optional(),
  pets: z.array(z.enum(FAMILY_PETS)).max(FAMILY_PETS.length).optional(),
});

/**
 * Controlador HTTP — RF-49 (Familia), "Tu familia" (`/api/agenda/family`;
 * comparte la función de la agenda porque no caben más): GET la devuelve (o
 * `null`) y POST la guarda. El usuario sale siempre de la sesión, nunca del cuerpo.
 */
export default sessionHandler({
  route: "/api/agenda/family",
  GET: action({ summary: "«Tu familia» (o null)", execute: ({ context, user }) => context.getFamilyProfile(user.id) }),
  POST: action({ summary: "Guardar «Tu familia»", schema: ProfileSchema, execute: ({ context, user, body }) => context.saveFamilyProfile({ userId: user.id, ...body }) }),
});
