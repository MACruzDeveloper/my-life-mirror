import { z } from "zod";
import { ok } from "#shared/domain/Result.js";
import { MAX_ID_LENGTH } from "#shared/infrastructure/http/authLimits.js";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";
import { IdQuery } from "#shared/infrastructure/http/querySchemas.js";
import { ALTERNATIVES_ANSWERS, MAX_DECISION_INFLUENCES, MAX_DECISION_TITLE_LENGTH, REPEAT_ANSWERS, REVIEW_OUTCOMES } from "#modules/decisions/domain/Decision.js";

/** "AAAA-MM-DD": el caso de uso comprueba que sea un día real y su rango. */
const IsoDay = z.string().max(10);

const AddDecisionSchema = z.object({
  /** El caso de uso recorta espacios y comprueba la longitud de nuevo. */
  title: z.string().max(MAX_DECISION_TITLE_LENGTH + 20),
  decidedOn: IsoDay,
  reviewOn: IsoDay,
  categoryId: z.string().max(MAX_ID_LENGTH).optional(),
  /** Las claves las valida el caso de uso contra el catálogo. */
  influences: z.array(z.string().max(40)).max(MAX_DECISION_INFLUENCES).optional(),
  feeling: z.string().max(40).optional(),
  alternatives: z.enum(ALTERNATIVES_ANSWERS).optional(),
});

const ReviewDecisionSchema = z.object({
  id: z.string().min(1).max(MAX_ID_LENGTH),
  outcome: z.enum(REVIEW_OUTCOMES),
  wouldRepeat: z.enum(REPEAT_ANSWERS).optional(),
  nextReviewOn: IsoDay.optional(),
});

/**
 * Controlador HTTP — RF-51, el diario de decisiones (`/api/categories/decisions`):
 * GET lista las suyas, POST apunta una, PATCH la revisa y DELETE `?id=` borra
 * una suya. Comparte función con categorías (límite de 12 funciones). El
 * usuario sale siempre de la sesión, nunca del cuerpo.
 */
export default sessionHandler({
  route: "/api/categories/decisions",
  GET: action({ summary: "Las decisiones del diario, la más reciente primero", execute: ({ context, user }) => context.listDecisions(user.id) }),
  POST: action({ summary: "Apuntar una decisión", schema: AddDecisionSchema, status: 201, execute: ({ context, user, body }) => context.addDecision({ userId: user.id, ...body }) }),
  PATCH: action({
    summary: "Revisar una decisión: cómo salió y si se repetiría, o aplazarla",
    schema: ReviewDecisionSchema,
    execute: ({ context, user, body: { id, ...review } }) => context.reviewDecision({ userId: user.id, decisionId: id, ...review }),
  }),
  DELETE: action({
    summary: "Borrar una decisión (`?id=`)",
    query: IdQuery,
    execute: async ({ context, user, query }) => {
      const result = await context.deleteDecision({ userId: user.id, decisionId: query.id });
      return result.ok ? ok({ deleted: true }) : result;
    },
  }),
});
