import { describe, expect, it } from "vitest";
import { type AiCallCost, summarizeAiSpend } from "@modules/recommendations/domain/aiSpend";

const now = new Date("2026-12-26T12:00:00Z");
const call = (label: string, costUsd: number, at: string): AiCallCost => ({ label, model: "claude-haiku-5-5", inputTokens: 900, outputTokens: 200, cacheReadTokens: 0, cacheWriteTokens: 0, costUsd, createdAt: new Date(at) });

describe("summarizeAiSpend (ADM-07)", () => {
  const calls = [
    call("writer", 0.0002, "2026-11-30T23:59:00Z"), // del mes pasado
    call("writer", 0.0003, "2026-12-02T10:00:00Z"),
    call("reviewer", 0.0001, "2026-12-10T10:00:00Z"),
    call("writer", 0.0003, "2026-12-20T10:00:00Z"),
    call("suggester", 0.0002, "2026-12-25T10:00:00Z"),
  ];

  it("el total del mes y por función, sin lo del mes pasado", () => {
    const { month } = summarizeAiSpend(calls, [], now);

    expect(month.from).toEqual(new Date("2026-12-01T00:00:00Z"));
    expect(month.calls).toBe(4);
    expect(month.totalUsd).toBeCloseTo(0.0009, 10);
    expect(month.byLabel).toEqual([
      { label: "writer", calls: 2, costUsd: expect.closeTo(0.0006, 10) },
      { label: "suggester", calls: 1, costUsd: expect.closeTo(0.0002, 10) },
      { label: "reviewer", calls: 1, costUsd: expect.closeTo(0.0001, 10) },
    ]);
  });

  it("el saldo estimado es el último apuntado menos lo gastado desde entonces, aunque sea del mes pasado", () => {
    const checks = [
      { id: "b", balanceUsd: 5, checkedAt: new Date("2026-12-15T00:00:00Z") },
      { id: "a", balanceUsd: 9, checkedAt: new Date("2026-11-01T00:00:00Z") },
    ];

    const { balance } = summarizeAiSpend(calls, checks, now);

    expect(balance).toMatchObject({ checkedUsd: 5, checkedAt: new Date("2026-12-15T00:00:00Z"), low: false });
    expect(balance?.spentSinceUsd).toBeCloseTo(0.0005, 10);
    expect(balance?.estimatedUsd).toBeCloseTo(4.9995, 10);
    expect(summarizeAiSpend(calls, [checks[1]], now).balance?.spentSinceUsd).toBeCloseTo(0.0011, 10);
  });

  it("por debajo de 1 USD avisa; sin ningún saldo apuntado no hay estimación", () => {
    expect(summarizeAiSpend(calls, [{ id: "x", balanceUsd: 1, checkedAt: new Date("2026-12-01T00:00:00Z") }], now).balance?.low).toBe(true);
    expect(summarizeAiSpend(calls, [], now).balance).toBeUndefined();
  });
});
