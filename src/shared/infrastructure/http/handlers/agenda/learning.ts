import { z } from "zod";
import { ok } from "#shared/domain/Result.js";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";
import { IdQuery } from "#shared/infrastructure/http/querySchemas.js";
import { LEARNING_KINDS, LEARNING_STATUSES, MAX_LEARNING_TITLE_LENGTH } from "#modules/learning/domain/LearningGoal.js";

/** La fecha real la comprueba el caso de uso; el día del logro lo pone el servidor, nunca el cliente. */
const LearningGoalSchema = z.object({
  kind: z.enum(LEARNING_KINDS),
  /** El caso de uso recorta espacios y comprueba la longitud de nuevo. */
  title: z.string().max(MAX_LEARNING_TITLE_LENGTH + 20),
  status: z.enum(LEARNING_STATUSES),
  dueOn: z.string().max(10).optional(),
});

const UpdateLearningGoalSchema = LearningGoalSchema.extend({ id: z.string().max(64) });

/**
 * Controlador HTTP — RF-49 (Formación), Tus retos de aprendizaje
 * (`/api/agenda/learning`; comparte la función de la agenda porque no caben
 * más): GET lista los propios, POST añade uno, PATCH cambia uno suyo y DELETE
 * `?id=` lo borra. El usuario sale siempre de la sesión, nunca del cuerpo.
 */
export default sessionHandler({
  route: "/api/agenda/learning",
  GET: action({ summary: "Los retos de aprendizaje", execute: ({ context, user }) => context.listLearningGoals(user.id) }),
  POST: action({ summary: "Añadir un reto", schema: LearningGoalSchema, status: 201, execute: ({ context, user, body }) => context.addLearningGoal({ userId: user.id, ...body }) }),
  PATCH: action({ summary: "Editar un reto o marcarlo como logrado", schema: UpdateLearningGoalSchema, execute: ({ context, user, body }) => context.updateLearningGoal({ userId: user.id, ...body }) }),
  DELETE: action({
    summary: "Borrar un reto (`?id=`)",
    query: IdQuery,
    execute: async ({ context, user, query }) => {
      const result = await context.deleteLearningGoal({ userId: user.id, id: query.id });
      return result.ok ? ok({ deleted: true }) : result;
    },
  }),
});
