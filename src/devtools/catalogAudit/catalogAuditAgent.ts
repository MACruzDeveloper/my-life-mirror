import { z } from "zod";
import { SUPPORTED_LOCALES } from "#shared/domain/locales.js";
import { CheckTextInput, ListIdeasInput, type CatalogQueries } from "#modules/recommendations/application/CatalogQueries.js";
import { ANTHROPIC_MODEL } from "#modules/recommendations/infrastructure/anthropic/AnthropicStructuredModel.js";
import { CONTENT_RULES } from "#modules/recommendations/infrastructure/anthropic/prompts.js";
import { runAgentLoop, type AgentLimits, type AgentRun, type AgentStep, type AgentTool } from "../agentLoop.js";

export const AUDIT_RULES = ["obligation", "professionalAdvice", "clinical", "judgement", "translationMismatch", "length", "other"] as const;

export const CatalogAuditReport = z.object({
  category: z.string().max(40),
  checkedKeys: z.array(z.string().max(60)).max(100),
  findings: z
    .array(
      z.object({
        key: z.string().max(60),
        locale: z.enum(SUPPORTED_LOCALES),
        rule: z.enum(AUDIT_RULES),
        excerpt: z.string().max(200),
        suggestion: z.string().max(300),
      }),
    )
    .max(50),
});
export type CatalogAuditReport = z.infer<typeof CatalogAuditReport>;

export const DEFAULT_AUDIT_LIMITS: AgentLimits = { maxIterations: 8, maxCostUsd: 0.05, maxTokens: 2000 };

export const AUDIT_SYSTEM = `You audit the curated self-improvement ideas of a wellbeing app. The app is "a mirror, not an exam": warm, calm, never pushy. Each idea exists in Spanish (es) and English (en) under the same key.

For the category you are given:
1. Read its ideas in both languages with catalog_list_ideas.
2. If you doubt a sentence, check it with catalog_check_text (length and blocked terms).
3. Report only real problems: a broken content rule below, or a translation that changes the action (a different activity, size or timing). Quote the exact excerpt and suggest a minimal fix in the same language.

Do not propose new activities or rewrite ideas that are fine. An empty findings list is a good result. List in checkedKeys every key you read.

${CONTENT_RULES}`;

/**
 * DEV-01: el agente revisor del catálogo. Dos herramientas de solo lectura sobre
 * el catálogo curado; ningún dato de usuarios. El informe es una propuesta para el
 * autor: el agente no cambia nada.
 */
export async function auditCategory(options: {
  client: Parameters<typeof runAgentLoop>[0]["client"];
  queries: CatalogQueries;
  category: string;
  limits?: AgentLimits;
  onStep: (step: AgentStep) => void;
}): Promise<AgentRun<CatalogAuditReport> & { discardedFindings: number }> {
  const { client, queries, category, limits = DEFAULT_AUDIT_LIMITS, onStep } = options;
  const readKeys = new Set<string>();

  const listIdeas: AgentTool<ListIdeasInput> = {
    name: "catalog_list_ideas",
    description:
      'Returns the curated ideas of one category in one language, as a list of { key, text }. Call it once per language ("es" and "en") for the category under review. An unknown category returns an empty list.',
    input: ListIdeasInput,
    run: async (input) => {
      const ideas = queries.listIdeas(input);
      for (const idea of ideas) readKeys.add(idea.key);
      return ideas;
    },
  };
  const checkText: AgentTool<CheckTextInput> = {
    name: "catalog_check_text",
    description:
      'Runs the app\'s deterministic filter on a text: length (40 to 400 characters) and blocked terms. Returns { safe: true } or { safe: false, reason, detail }. Use it on sentences you doubt; it does not judge tone.',
    input: CheckTextInput,
    run: async (input) => queries.checkText(input),
  };

  const run = await runAgentLoop({
    client,
    model: ANTHROPIC_MODEL,
    system: AUDIT_SYSTEM,
    userMessage: `Audit the category "${category}".`,
    tools: [listIdeas, checkText] as AgentTool<unknown>[],
    output: CatalogAuditReport,
    limits,
    onStep,
  });
  if (!run.result) return { ...run, discardedFindings: 0 };

  // Como en RF-45: el modelo no puede informar de una idea que no ha leído.
  const findings = run.result.findings.filter((finding) => readKeys.has(finding.key));
  return {
    ...run,
    result: { ...run.result, findings, checkedKeys: run.result.checkedKeys.filter((key) => readKeys.has(key)) },
    discardedFindings: run.result.findings.length - findings.length,
  };
}
