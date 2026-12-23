import { z } from "zod";
import { SUPPORTED_LOCALES } from "#shared/domain/locales.js";
import { isExcludedFromAi } from "#modules/categories/domain/CatalogCategory.js";
import { STANDARD_CATEGORIES } from "#modules/categories/domain/standardCategories.js";
import { CheckTextInput, createCatalogQueries, ListIdeasInput } from "#modules/recommendations/application/CatalogQueries.js";
import type { IdeaTexts } from "#modules/recommendations/domain/IdeaTexts.js";
import type { AgentTool } from "../agentLoop.js";
import { demoScores } from "./demoReadModel.js";

/**
 * DEV-01: las herramientas del servidor MCP local. Todas de solo lectura, sobre
 * contenido curado y la cuenta ficticia; nunca la base de datos ni datos de usuarios.
 * Tienen la misma forma que las del agente (`AgentTool`).
 */
export function createMcpTools(texts: IdeaTexts): AgentTool<unknown>[] {
  const queries = createCatalogQueries(texts);
  const withIdeas = new Set(queries.listCategories());
  const tools = [
    {
      name: "catalog_list_categories",
      description:
        'Lists the standard life categories of the app: key, name in each language, whether it is sensitive data, whether it is kept out of the AI, and whether it has its own curated ideas (the others use "general").',
      input: z.object({}),
      run: async () =>
        STANDARD_CATEGORIES.map((category) => ({
          key: category.key,
          names: Object.fromEntries(SUPPORTED_LOCALES.map((locale) => [locale, category.translations[locale].name])),
          sensitive: category.isSensitiveData,
          aiExcluded: isExcludedFromAi(category.isSensitiveData, category),
          hasOwnIdeas: withIdeas.has(category.key),
        })),
    } satisfies AgentTool<Record<string, never>>,
    {
      name: "catalog_list_ideas",
      description: 'Returns the curated ideas of one category in one language, as a list of { key, text }. Use "general" for the shared ideas. An unknown category returns an empty list.',
      input: ListIdeasInput,
      run: async (input) => queries.listIdeas(input),
    } satisfies AgentTool<ListIdeasInput>,
    {
      name: "catalog_check_text",
      description: "Runs the app's deterministic filter on a text: length (40 to 400 characters) and blocked terms. Returns { safe: true } or { safe: false, reason, detail }. It does not judge tone.",
      input: CheckTextInput,
      run: async (input) => queries.checkText(input),
    } satisfies AgentTool<CheckTextInput>,
    {
      name: "demo_get_scores",
      description:
        "Scores of the fictitious demo account, as the AI would see them: current score, monthly past scores (oldest first), trend against the previous month (as the app computes it), and the labels of what helps and what is hard. Sensitive categories and free text are never included.",
      input: z.object({ locale: z.enum(SUPPORTED_LOCALES) }),
      run: async ({ locale }) => demoScores(locale, texts),
    } satisfies AgentTool<{ locale: (typeof SUPPORTED_LOCALES)[number] }>,
  ];
  return tools as AgentTool<unknown>[];
}

/** La respuesta MCP de una herramienta: el resultado en JSON, o `isError` con el motivo. */
export async function toMcpResult<I>(tool: AgentTool<I>, rawInput: unknown) {
  const fail = (message: string) => ({ isError: true, content: [{ type: "text" as const, text: message }] });
  const input = tool.input.safeParse(rawInput);
  if (!input.success) return fail(`Invalid input: ${z.prettifyError(input.error)}`);
  try {
    return { content: [{ type: "text" as const, text: JSON.stringify(await tool.run(input.data)) }] };
  } catch (error) {
    return fail(`Tool failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}
