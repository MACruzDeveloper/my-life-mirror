import { z } from "zod";
import { ok } from "#shared/domain/Result.js";
import { MAX_ID_LENGTH } from "#shared/infrastructure/http/authLimits.js";
import { action, sessionHandler } from "#shared/infrastructure/http/sessionHandler.js";
import { LocaleParam } from "#shared/infrastructure/http/querySchemas.js";

const ReportSchema = z.object({ id: z.string().min(1).max(MAX_ID_LENGTH) });

/**
 * Controlador HTTP — RF-43, lo que comparten otras personas (`/api/categories/shared`):
 * GET `?categoryId=&locale=` lista las de la misma categoría del catálogo (solo
 * id y texto) y POST `{ id }` reporta una, que deja de verse al momento.
 */
export default sessionHandler({
  route: "/api/categories/shared",
  GET: action({
    summary: "Lo que comparten otras personas en una categoría (`?categoryId=&locale=`)",
    query: z.object({ categoryId: z.string().min(1).max(MAX_ID_LENGTH), locale: LocaleParam }),
    execute: ({ context, user, query }) => context.listSharedExperiences({ userId: user.id, ...query }),
  }),
  POST: action({
    summary: "Reportar una experiencia compartida (deja de verse al momento)",
    schema: ReportSchema,
    execute: async ({ context, user, body }) => {
      const result = await context.reportSharedExperience({ userId: user.id, experienceId: body.id });
      return result.ok ? ok({ reported: true }) : result;
    },
  }),
});
