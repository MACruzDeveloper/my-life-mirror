import { z } from "zod";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";
import { SPORT_COMPANY, SPORT_CURRENT, SPORT_DAYS, SPORT_INTENSITY } from "#modules/sport/domain/SportProfile.js";

const SportProfileSchema = z.object({
  current: z.enum(SPORT_CURRENT),
  daysPerWeek: z.union(SPORT_DAYS.map((days) => z.literal(days)) as [z.ZodLiteral<1>, z.ZodLiteral<2>, z.ZodLiteral<3>]),
  company: z.enum(SPORT_COMPANY),
  intensity: z.enum(SPORT_INTENSITY),
});

/**
 * Controlador HTTP — RF-49 (Deporte), Tu punto de partida (`/api/agenda/sport`;
 * comparte la función de la agenda porque no caben más): GET devuelve las
 * respuestas propias (`null` si no hay) y POST las guarda enteras. El usuario
 * sale siempre de la sesión, nunca del cuerpo.
 */
export default sessionHandler({
  route: "/api/agenda/sport",
  GET: action({ summary: "«Tu punto de partida» en Deporte (o null)", execute: ({ context, user }) => context.getSportProfile(user.id) }),
  POST: action({ summary: "Guardar «Tu punto de partida» entero", schema: SportProfileSchema, execute: ({ context, user, body }) => context.saveSportProfile({ userId: user.id, ...body }) }),
});
