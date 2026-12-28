import { describe, expect, it } from "vitest";
import { decisionPatterns, MIN_REVIEWED_FOR_PATTERNS } from "@modules/decisions/domain/DecisionPatterns";

type Reviewed = { outcome?: string; wouldRepeat?: string; influences: string[]; feeling?: string; alternatives?: string };
const decision = (outcome: string, wouldRepeat: string, influences: string[], feeling?: string, alternatives?: string): Reviewed => ({ outcome, wouldRepeat, influences, ...(feeling ? { feeling } : {}), ...(alternatives ? { alternatives } : {}) });

describe("patrones del diario de decisiones (RF-51, parte A)", () => {
  it("hasta 8 revisadas no saca nada, y dice cuántas lleva; las pendientes no cuentan", () => {
    const seven = Array.from({ length: 7 }, () => decision("good", "yes", ["friends"], "calm"));
    expect(decisionPatterns([...seven, { influences: ["friends"] }])).toEqual({ reviewed: 7, patterns: [] });
    expect(MIN_REVIEWED_FOR_PATTERNS).toBe(8);
  });

  it("cuenta lo que aparece a menudo en las que salieron bien y, aparte, en las que repetiría: al menos la mitad y dos veces", () => {
    const decisions = [
      decision("good", "yes", ["friends", "data"], "calm", "yes"),
      decision("good", "yes", ["friends"], "calm", "yes"),
      decision("good", "no", ["friends"], "rushed", "yes"),
      decision("good", "yes", ["coin"], "calm", "no"),
      decision("bad", "yes", ["data"], "calm", "yes"),
      decision("bad", "no", ["coin"], "rushed"),
      decision("mixed", "unsure", ["coin"], "rushed"),
      decision("bad", "no", ["coin"], "pressure"),
    ];
    const result = decisionPatterns(decisions);

    expect(result.reviewed).toBe(8);
    // Dos frases por grupo como mucho, lo que más se repite: es un vistazo, no un informe.
    expect(result.patterns).toEqual([
      // 4 salieron bien: amigos en 3 y con calma en 3 (con alternativas, también 3, se queda fuera).
      { group: "good", total: 4, kind: "influence", key: "friends", count: 3 },
      { group: "good", total: 4, kind: "feeling", key: "calm", count: 3 },
      // 4 repetiría: con calma en las 4 y con alternativas en 3.
      { group: "repeat", total: 4, kind: "feeling", key: "calm", count: 4 },
      { group: "repeat", total: 4, kind: "alternatives", key: "yes", count: 3 },
    ]);
    expect(result.patterns.length).toBeLessThanOrEqual(4);
  });

  it("un grupo de menos de tres no saca conclusiones", () => {
    const decisions = [...Array.from({ length: 6 }, () => decision("bad", "no", ["coin"], "rushed")), decision("good", "yes", ["friends"], "calm"), decision("good", "yes", ["friends"], "calm")];
    expect(decisionPatterns(decisions).patterns).toEqual([]);
  });
});
