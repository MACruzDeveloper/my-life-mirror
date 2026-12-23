import { z } from "zod";
import { MAX_RITUAL_LABEL_LENGTH, MAX_RITUAL_STEPS } from "#modules/health/domain/SleepRitual.js";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";

const SleepRitualSchema = z.object({
  steps: z.array(z.object({ time: z.string().max(5), label: z.string().max(MAX_RITUAL_LABEL_LENGTH * 2) })).max(MAX_RITUAL_STEPS),
});

/**
 * Controlador HTTP — RF-49 (Salud), "Tu ritual para dormir"
 * (`/api/agenda/sleep`; comparte la función de la agenda): GET lo devuelve (o
 * `null`) y POST lo guarda, solo con Salud activa. Hora y texto los valida el
 * caso de uso; aquí, solo los topes.
 */
export default sessionHandler({
  route: "/api/agenda/sleep",
  GET: action({ summary: "«Tu ritual para dormir» (o null)", execute: ({ context, user }) => context.getSleepRitual(user.id) }),
  POST: action({ summary: "Guardar el ritual (solo con Salud activa)", schema: SleepRitualSchema, execute: ({ context, user, body }) => context.saveSleepRitual({ userId: user.id, ...body }) }),
});
