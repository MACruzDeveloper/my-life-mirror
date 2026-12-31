import { z } from "zod";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";

/**
 * Controlador HTTP — la campana de avisos (`/api/agenda/notifications?today=AAAA-MM-DD`), en
 * una sola llamada en vez de siete; comparte la función de la agenda porque no caben más. `today`
 * es el día del navegador: los avisos se cuentan en la zona horaria de quien mira.
 */
export default sessionHandler({
  route: "/api/agenda/notifications",
  GET: action({
    summary: "Los avisos de la campana (`?today=AAAA-MM-DD`, el día del navegador)",
    // Opcional: sin él, el servidor cuenta el día en UTC.
    query: z.object({ today: z.string().max(10).optional() }),
    execute: ({ context, user, query }) => context.getNotifications({ userId: user.id, today: query.today, rol: user.rol }),
  }),
});
