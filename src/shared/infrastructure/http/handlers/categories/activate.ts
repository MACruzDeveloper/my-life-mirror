import { z } from "zod";
import { CURRENT_POLICY_VERSION } from "#modules/consent/domain/CurrentPolicy.js";
import { MAX_ID_LENGTH } from "#shared/infrastructure/http/authLimits.js";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";

const ActivateCategorySchema = z.object({
  categoryId: z.string().max(MAX_ID_LENGTH),
});

/**
 * Controlador HTTP — RF-07, extendido por RF-04 para categorías sensibles.
 * La versión de política la fija el servidor (`CURRENT_POLICY_VERSION`),
 * nunca el cliente — no es algo que el navegador deba poder decidir.
 * `CONSENT_REQUIRED` se traduce a 409 (con su `code`, que el cliente usa para
 * abrir el consentimiento): el estado del recurso impide la operación hasta que se resuelva.
 */
export default sessionHandler({
  route: "/api/categories/activate",
  POST: action({
    summary: "Activar una categoría (409 `CONSENT_REQUIRED` si es sensible y falta el consentimiento)",
    schema: ActivateCategorySchema,
    execute: ({ context, user, body }) => context.activateCategory({ userId: user.id, categoryId: body.categoryId, policyVersion: CURRENT_POLICY_VERSION }),
  }),
});
