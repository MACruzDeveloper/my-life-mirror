import { describe, expect, it } from "vitest";
import { cutSavings, futureValue } from "@modules/finances/domain/calculators";

describe("la calculadora de Finanzas (RF-49)", () => {
  it("si invierto: interés compuesto mensual sobre lo inicial y lo que se añade cada mes", () => {
    expect(futureValue({ initial: 1000, monthly: 0, years: 1, annualRatePct: 0 })).toEqual({ contributed: 1000, value: 1000 });
    // 1000 € al 12 % anual (1 % al mes) durante un año: 1000 · 1,01^12.
    expect(futureValue({ initial: 1000, monthly: 0, years: 1, annualRatePct: 12 }).value).toBeCloseTo(1126.83, 2);
    const withMonthly = futureValue({ initial: 0, monthly: 100, years: 10, annualRatePct: 7 });
    expect(withMonthly.contributed).toBe(12_000);
    expect(withMonthly.value).toBeCloseTo(17_308.48, 0);
  });

  it("si dejo de pagar: lo ahorrado en esos años y lo que sería si se invierte", () => {
    const cut = cutSavings({ monthly: 50, years: 1, annualRatePct: 0 });
    expect(cut).toEqual({ perYear: 600, saved: 600, invested: 600 });
    expect(cutSavings({ monthly: 50, years: 10, annualRatePct: 7 }).invested).toBeGreaterThan(6000);
  });
});
