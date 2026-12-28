import { z } from "zod";
import { ok } from "#shared/domain/Result.js";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";
import { IdQuery } from "#shared/infrastructure/http/querySchemas.js";
import { FINANCE_KINDS, FINANCE_PERIODS, MAX_FINANCE_NAME_LENGTH } from "#modules/finances/domain/FinanceEntry.js";

const amount = z.number().int().nonnegative();

/** Los límites finos (máximo, campos de cada tipo, fecha real) los comprueba el caso de uso. */
const FinanceEntrySchema = z.object({
  kind: z.enum(FINANCE_KINDS),
  /** El caso de uso recorta espacios y comprueba la longitud de nuevo. */
  name: z.string().max(MAX_FINANCE_NAME_LENGTH + 20),
  amountCents: amount,
  period: z.enum(FINANCE_PERIODS).optional(),
  monthlyPaymentCents: amount.optional(),
  savedCents: amount.optional(),
  dueOn: z.string().max(10).optional(),
});

const UpdateFinanceEntrySchema = FinanceEntrySchema.extend({ id: z.string().max(64) });

/**
 * Controlador HTTP — RF-49 (Finanzas), Tu dinero (`/api/agenda/finances`; comparte
 * la función de la agenda porque no caben más): GET lista las filas propias,
 * POST añade una, PATCH cambia una suya y DELETE `?id=` la borra. El usuario
 * sale siempre de la sesión, nunca del cuerpo.
 */
export default sessionHandler({
  route: "/api/agenda/finances",
  GET: action({ summary: "Las filas de «Tu dinero»", execute: ({ context, user }) => context.listFinanceEntries(user.id) }),
  POST: action({ summary: "Añadir una fila", schema: FinanceEntrySchema, status: 201, execute: ({ context, user, body }) => context.addFinanceEntry({ userId: user.id, ...body }) }),
  PATCH: action({ summary: "Editar una fila", schema: UpdateFinanceEntrySchema, execute: ({ context, user, body }) => context.updateFinanceEntry({ userId: user.id, ...body }) }),
  DELETE: action({
    summary: "Borrar una fila (`?id=`)",
    query: IdQuery,
    execute: async ({ context, user, query }) => {
      const result = await context.deleteFinanceEntry({ userId: user.id, id: query.id });
      return result.ok ? ok({ deleted: true }) : result;
    },
  }),
});
