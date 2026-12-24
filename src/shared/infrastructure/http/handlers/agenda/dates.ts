import { z } from "zod";
import { ok } from "#shared/domain/Result.js";
import { IMPORTANT_DATE_KINDS, MAX_IMPORTANT_DATE_TITLE_LENGTH } from "#modules/family/domain/ImportantDate.js";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";

const AddDateSchema = z.object({
  /** El caso de uso recorta espacios y comprueba la longitud de nuevo. */
  title: z.string().max(MAX_IMPORTANT_DATE_TITLE_LENGTH + 20),
  kind: z.enum(IMPORTANT_DATE_KINDS),
  month: z.number().int(),
  day: z.number().int(),
});

/**
 * Controlador HTTP — RF-49 (Familia), "Fechas importantes" (`/api/agenda/dates`;
 * comparte la función de la agenda porque no caben más): GET las lista, POST
 * añade una y DELETE `?id=` borra una suya. El usuario sale siempre de la sesión.
 */
export default sessionHandler({
  route: "/api/agenda/dates",
  GET: action({ summary: "Las fechas importantes", execute: ({ context, user }) => context.listImportantDates(user.id) }),
  POST: action({ summary: "Añadir una fecha importante", schema: AddDateSchema, status: 201, execute: ({ context, user, body }) => context.addImportantDate({ userId: user.id, ...body }) }),
  DELETE: action({
    summary: "Borrar una fecha importante (`?id=`)",
    execute: async ({ context, user, query }) => {
      const result = await context.deleteImportantDate({ userId: user.id, dateId: (query.get("id") ?? "").slice(0, 40) });
      return result.ok ? ok({ deleted: true }) : result;
    },
  }),
});
