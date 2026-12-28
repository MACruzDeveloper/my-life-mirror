import { z } from "zod";
import { ok } from "#shared/domain/Result.js";
import { logger } from "#shared/infrastructure/logger.js";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";
import { IdQuery } from "#shared/infrastructure/http/querySchemas.js";

const BalanceSchema = z.object({ balanceUsd: z.number().max(1_000_000) }).meta({
  description: "El saldo que se ve en la consola de Anthropic, en USD.",
  examples: [{ balanceUsd: 4.83 }],
});

/**
 * Controlador HTTP — ADM-07, el gasto de la IA (`/api/admin/ai-spend`): GET el resumen
 * del mes y el saldo estimado, POST apunta el saldo de la consola y DELETE `?id=` borra un
 * apunte equivocado. Solo admin (lo comprueba el caso de uso), y el intento queda en el log.
 */
export default sessionHandler({
  route: "/api/admin/ai-spend",
  onDenied: (userId) => logger.warn("Acceso de administración denegado", { route: "/api/admin/ai-spend", userId }),
  GET: action({ summary: "Gasto de IA del mes y saldo estimado (ADM-07)", execute: ({ context, user }) => context.aiSpend.summary(user) }),
  POST: action({ summary: "Apuntar el saldo de la consola de Anthropic", schema: BalanceSchema, status: 201, execute: ({ context, user, body }) => context.aiSpend.addBalanceCheck(user, body) }),
  DELETE: action({
    summary: "Borrar un saldo apuntado (`?id=`)",
    query: IdQuery,
    execute: async ({ context, user, query }) => {
      const result = await context.aiSpend.deleteBalanceCheck(user, query.id);
      return result.ok ? ok({ deleted: true }) : result;
    },
  }),
});
