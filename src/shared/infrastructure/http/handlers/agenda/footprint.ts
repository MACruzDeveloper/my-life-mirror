import { z } from "zod";
import { CAR_LABELS, HABITS, HOME_RATINGS } from "#modules/volunteering/domain/Footprint.js";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";

const HabitList = z.array(z.string().max(40)).max(HABITS.length);

const FootprintSchema = z.object({
  doing: HabitList,
  wanted: HabitList,
  homeRating: z.enum(HOME_RATINGS).optional(),
  carLabel: z.enum(CAR_LABELS).optional(),
});

/**
 * Controlador HTTP — RF-49 (Voluntariado, fase 2), "Tu huella"
 * (`/api/agenda/footprint`; comparte la función de la agenda porque no caben
 * más): GET la devuelve (o `null`) y POST la guarda. El usuario sale siempre de
 * la sesión, nunca del cuerpo.
 */
export default sessionHandler({
  route: "/api/agenda/footprint",
  GET: action({ summary: "«Tu huella» (o null)", execute: ({ context, user }) => context.getFootprint(user.id) }),
  POST: action({ summary: "Guardar «Tu huella»", schema: FootprintSchema, execute: ({ context, user, body }) => context.saveFootprint({ userId: user.id, ...body }) }),
});
