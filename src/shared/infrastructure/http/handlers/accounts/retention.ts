import { z } from "zod";
import { RETENTION_MONTHS } from "#modules/accounts/domain/DataRetention.js";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";

// Un número de la lista cerrada, o `null` para «nunca».
const RetentionSchema = z.object({ months: z.literal(RETENTION_MONTHS).nullable() });

/** Controlador HTTP — SEC-07: cuánto se guardan las notas, experiencias y decisiones (en *Privacidad y datos*). */
export default sessionHandler({
  route: "/api/accounts/retention",
  GET: action({
    summary: "El plazo de caducidad propio (SEC-07): `months` (3, 6, 12 o null) y, en las cuentas que ya existían, `graceUntil`",
    execute: ({ context, user }) => context.getDataRetention(user.id),
  }),
  POST: action({
    summary: "Cambiar el plazo de caducidad (SEC-07); uno más corto no borra nada en el momento",
    schema: RetentionSchema,
    execute: ({ context, user, body }) => context.setDataRetention({ userId: user.id, months: body.months }),
  }),
});
