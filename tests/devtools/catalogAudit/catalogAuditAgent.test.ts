import { describe, expect, it } from "vitest";
import type Anthropic from "@anthropic-ai/sdk";
import { auditCategory, CatalogAuditReport } from "../../../src/devtools/catalogAudit/catalogAuditAgent";
import { FakeCatalogAuditClient } from "../../../src/devtools/catalogAudit/FakeCatalogAuditClient";
import { createCatalogQueries } from "@modules/recommendations/application/CatalogQueries";
import { JsonIdeaTexts } from "@modules/recommendations/infrastructure/JsonIdeaTexts";

const queries = createCatalogQueries(new JsonIdeaTexts());
const usage = { input_tokens: 0, output_tokens: 0 };
const finding = (key: string) => ({ key, locale: "es", rule: "obligation", excerpt: "tienes que", suggestion: "Invita en vez de obligar." });

function scripted(responses: unknown[]) {
  return { messages: { create: async () => responses.shift() as Anthropic.Messages.Message } };
}

describe("auditCategory (DEV-01)", () => {
  it("descarta los hallazgos sobre ideas que no ha leído y conserva el resto", async () => {
    const client = scripted([
      { stop_reason: "tool_use", usage, content: [{ type: "tool_use", id: "t1", name: "catalog_list_ideas", input: { category: "deporte", locale: "es" } }] },
      {
        stop_reason: "end_turn",
        usage,
        content: [{ type: "text", text: JSON.stringify({ category: "deporte", checkedKeys: ["deporte.1"], findings: [finding("deporte.1"), finding("deporte.99")] }) }],
      },
    ]);

    const run = await auditCategory({ client, queries, category: "deporte", onStep: () => {} });

    expect(run.status).toBe("done");
    expect(run.result?.findings.map((f) => f.key)).toEqual(["deporte.1"]);
    expect(run.discardedFindings).toBe(1);
  });

  it("el cliente simulado recorre las herramientas y termina con un informe válido, sin gasto", async () => {
    const run = await auditCategory({ client: new FakeCatalogAuditClient(), queries, category: "deporte", onStep: () => {} });

    expect(run.status).toBe("done");
    expect(CatalogAuditReport.safeParse(run.result).success).toBe(true);
    expect(run.result?.checkedKeys).toContain("deporte.1");
    expect(run.costUsd).toBe(0);
  });
});
