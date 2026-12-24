import { z } from "zod";
import { HEALTH_HABITS } from "#modules/health/domain/HealthHabits.js";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";

const HabitList = z.array(z.string().max(40)).max(HEALTH_HABITS.length);

const HealthHabitsSchema = z.object({ doing: HabitList, changing: HabitList });

/**
 * Controlador HTTP — RF-49 (Salud), "Tus hábitos" (`/api/agenda/health`;
 * comparte la función de la agenda porque no caben más): GET los devuelve (o
 * `null`) y POST los guarda, solo con Salud activa. El usuario sale siempre de
 * la sesión, nunca del cuerpo.
 */
export default sessionHandler({
  route: "/api/agenda/health",
  GET: action({ summary: "«Tus hábitos» de Salud (o null)", execute: ({ context, user }) => context.getHealthHabits(user.id) }),
  POST: action({ summary: "Guardar «Tus hábitos» (solo con Salud activa)", schema: HealthHabitsSchema, execute: ({ context, user, body }) => context.saveHealthHabits({ userId: user.id, ...body }) }),
});
