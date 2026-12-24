import { describe, expect, it } from "vitest";
import { demoScores } from "../../../src/devtools/mcp/demoReadModel";
import { JsonIdeaTexts } from "@modules/recommendations/infrastructure/JsonIdeaTexts";

const SENSITIVE_OR_EXCLUDED = ["pareja", "espiritualidad", "salud"];

describe("demoScores (DEV-01): la cuenta ficticia, como la vería la IA", () => {
  it("no saca categorías sensibles ni excluidas de la IA, ni texto libre (diario o compartido)", () => {
    const scores = demoScores("es", new JsonIdeaTexts(), {
      categories: [
        { key: "deporte", pastScores: [5, 6], current: 4, helps: ["deporte.caminar"], difficulties: [], experiences: [{ daysAgo: 1, text: "texto del diario" }] },
        { key: "salud", pastScores: [5], current: 3, helps: [], difficulties: [] },
        { key: "pareja", pastScores: [5], current: 3, helps: [], difficulties: [] },
        { key: "noExiste", pastScores: [5], current: 3, helps: [], difficulties: [] },
      ],
    });

    expect(scores.map((score) => score.key)).toEqual(["deporte"]);
    expect(scores[0]).toMatchObject({ name: "Deporte", current: 4, trend: "down" });
    expect(JSON.stringify(scores)).not.toContain("texto del diario");
    expect(Object.keys(scores[0]).sort()).toEqual(["current", "difficulties", "helps", "key", "name", "pastScores", "trend"]);
  });

  it("con la cuenta de prueba real, ninguna categoría sensible y las ayudas con su texto", () => {
    const scores = demoScores("en", new JsonIdeaTexts());

    expect(scores.length).toBeGreaterThan(0);
    expect(scores.some((score) => SENSITIVE_OR_EXCLUDED.includes(score.key))).toBe(false);
    expect(scores.find((score) => score.key === "economia")?.helps.length).toBeGreaterThan(0);
  });
});
