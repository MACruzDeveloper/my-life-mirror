import { z } from "zod";
import { SUPPORTED_LOCALES } from "#shared/domain/locales.js";
import { checkCuratedText, type IdeaSafetyResult } from "../domain/ideaSafety.js";
import type { IdeaTexts } from "../domain/IdeaTexts.js";
import { CATEGORIES_WITH_TEMPLATES, GENERAL_TEMPLATE_KEYS } from "../domain/recommendationCatalog.js";

/** La categoría de las ideas que usan las categorías sin ideas propias. */
export const GENERAL_CATEGORY = "general";

export const ListIdeasInput = z.object({
  category: z.string().max(40).describe('Category key, e.g. "deporte", or "general" for the shared ideas'),
  locale: z.enum(SUPPORTED_LOCALES),
});
export type ListIdeasInput = z.infer<typeof ListIdeasInput>;

export const CheckTextInput = z.object({ text: z.string().max(2000) });
export type CheckTextInput = z.infer<typeof CheckTextInput>;

export interface CatalogIdea {
  key: string;
  text: string;
}

/**
 * DEV-01: consultas de solo lectura sobre el catálogo curado, para las herramientas
 * locales de desarrollo (el agente revisor y el servidor MCP). Nada de usuarios.
 */
export function createCatalogQueries(texts: IdeaTexts) {
  return {
    listCategories(): string[] {
      return [...CATEGORIES_WITH_TEMPLATES, GENERAL_CATEGORY];
    },
    listIdeas({ category, locale }: ListIdeasInput): CatalogIdea[] {
      const candidates = category === GENERAL_CATEGORY ? texts.templateTexts(GENERAL_TEMPLATE_KEYS, locale) : texts.candidatesFor(category, locale);
      return candidates.map(({ templateKey, text }) => ({ key: templateKey, text }));
    },
    checkText({ text }: CheckTextInput): IdeaSafetyResult {
      return checkCuratedText(text);
    },
  };
}

export type CatalogQueries = ReturnType<typeof createCatalogQueries>;
