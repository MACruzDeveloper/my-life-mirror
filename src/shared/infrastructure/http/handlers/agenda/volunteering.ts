import { z } from "zod";
import { HELP_WAYS, VOLUNTEER_CAUSES } from "#modules/volunteering/domain/VolunteerProfile.js";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";

const ProfileSchema = z.object({
  causes: z.array(z.enum(VOLUNTEER_CAUSES)).max(VOLUNTEER_CAUSES.length),
  way: z.enum(HELP_WAYS).optional(),
});

/**
 * Controlador HTTP — RF-49 (Voluntariado), "Cómo quieres ayudar"
 * (`/api/agenda/volunteering`; comparte la función de la agenda porque no caben
 * más): GET lo devuelve (o `null`) y POST lo guarda. El usuario sale siempre de
 * la sesión, nunca del cuerpo.
 */
export default sessionHandler({
  route: "/api/agenda/volunteering",
  GET: action({ summary: "«Cómo quieres ayudar» (o null)", execute: ({ context, user }) => context.getVolunteerProfile(user.id) }),
  POST: action({ summary: "Guardar «Cómo quieres ayudar»", schema: ProfileSchema, execute: ({ context, user, body }) => context.saveVolunteerProfile({ userId: user.id, ...body }) }),
});
