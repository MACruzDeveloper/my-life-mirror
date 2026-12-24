import { z } from "zod";
import { DREAM_JOBS, FUTURE_DIRECTIONS, HORIZONS, MAX_FUTURE_NOTE_LENGTH, WORK_STATUSES } from "#modules/work/domain/WorkProfile.js";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";

const Plan = z.object({ direction: z.enum(FUTURE_DIRECTIONS).optional(), note: z.string().max(MAX_FUTURE_NOTE_LENGTH + 40).optional() });

const WorkProfileSchema = z.object({
  status: z.enum(WORK_STATUSES).optional(),
  future: z.partialRecord(z.enum(HORIZONS), Plan),
  // Una lista cerrada (y no un `.refine`): así también sale en la documentación de la API.
  dreamJob: z.enum(DREAM_JOBS.map((job) => job.key) as [string, ...string[]]).optional(),
});

/**
 * Controlador HTTP — RF-49 (Trabajo) (`/api/agenda/work`; comparte la función de
 * la agenda porque no caben más): GET devuelve la situación, el futuro y el
 * trabajo soñado (o `null`) y POST los guarda. El usuario sale de la sesión.
 */
export default sessionHandler({
  route: "/api/agenda/work",
  GET: action({ summary: "La situación, el futuro y el trabajo soñado (o null)", execute: ({ context, user }) => context.getWorkProfile(user.id) }),
  POST: action({ summary: "Guardar la situación, el futuro y el trabajo soñado", schema: WorkProfileSchema, execute: ({ context, user, body }) => context.saveWorkProfile({ userId: user.id, ...body }) }),
});
