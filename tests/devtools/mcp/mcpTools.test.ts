import { describe, expect, it } from "vitest";
import { z } from "zod";
import { createMcpTools, toMcpResult } from "../../../src/devtools/mcp/mcpTools";
import { JsonIdeaTexts } from "@modules/recommendations/infrastructure/JsonIdeaTexts";

describe("herramientas del servidor MCP local (DEV-01)", () => {
  it("son cuatro, todas de lectura, y las categorías dicen cuáles quedan fuera de la IA", async () => {
    const tools = createMcpTools(new JsonIdeaTexts());
    expect(tools.map((tool) => tool.name)).toEqual(["catalog_list_categories", "catalog_list_ideas", "catalog_check_text", "demo_get_scores"]);

    const categories = (await tools[0].run({})) as { key: string; aiExcluded: boolean }[];
    expect(categories.find((category) => category.key === "pareja")?.aiExcluded).toBe(true);
    expect(categories.find((category) => category.key === "deporte")?.aiExcluded).toBe(false);
  });

  it("la respuesta va en JSON; una entrada inválida o un fallo vuelven como isError", async () => {
    const tool = { name: "t", description: "", input: z.object({ n: z.number() }), run: async ({ n }: { n: number }) => (n < 0 ? Promise.reject(new Error("negativo")) : { n }) };

    expect(await toMcpResult(tool, { n: 1 })).toEqual({ content: [{ type: "text", text: '{"n":1}' }] });
    expect(await toMcpResult(tool, { n: -1 })).toMatchObject({ isError: true, content: [{ text: expect.stringContaining("negativo") }] });
    expect(await toMcpResult(tool, { n: "x" })).toMatchObject({ isError: true });
  });
});
