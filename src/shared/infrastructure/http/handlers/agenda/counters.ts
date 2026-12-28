import { z } from "zod";
import { ok } from "#shared/domain/Result.js";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";
import { CatalogKeyParam } from "#shared/infrastructure/http/querySchemas.js";

const StartSchema = z.object({
  habitKey: z.string().max(40),
  startedOn: z.string().max(10),
  dailyCostCents: z.number().int().optional(),
});

const SlipSchema = z.object({ habitKey: z.string().max(40), on: z.string().max(10) });

/**
 * Controlador HTTP — RF-49 (Salud, fase 2), "Días sin" (`/api/agenda/counters`;
 * comparte la función de la agenda porque no caben más): GET los lista, POST
 * empieza uno (o lo vuelve a empezar), PATCH apunta una recaída y DELETE
 * `?habit=` lo quita. Hábito, fechas y gasto los valida el caso de uso.
 */
export default sessionHandler({
  route: "/api/agenda/counters",
  GET: action({ summary: "Los contadores de «Días sin»", execute: ({ context, user }) => context.listHabitCounters(user.id) }),
  POST: action({ summary: "Empezar (o volver a empezar) un contador", schema: StartSchema, execute: ({ context, user, body }) => context.startHabitCounter({ userId: user.id, ...body }) }),
  PATCH: action({ summary: "Apuntar una recaída", schema: SlipSchema, execute: ({ context, user, body }) => context.addCounterSlip({ userId: user.id, ...body }) }),
  DELETE: action({
    summary: "Quitar un contador (`?habit=`)",
    query: z.object({ habit: CatalogKeyParam }),
    execute: async ({ context, user, query }) => {
      const result = await context.deleteHabitCounter({ userId: user.id, habitKey: query.habit });
      return result.ok ? ok({ deleted: true }) : result;
    },
  }),
});
