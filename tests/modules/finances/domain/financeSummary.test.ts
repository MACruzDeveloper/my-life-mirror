import { describe, expect, it } from "vitest";
import { financeSummary, monthsToGoal } from "@modules/finances/domain/financeSummary";
import type { FinanceEntry } from "@modules/finances/domain/FinanceEntry";

const entry = (fields: Partial<FinanceEntry> & Pick<FinanceEntry, "kind" | "amountCents">): FinanceEntry => ({ id: "x", userId: "ana", name: "x", createdAt: new Date(), ...fields });

describe("el resumen de Tu dinero (RF-49, Finanzas)", () => {
  it("pasa lo anual a mensual, suma la cuota de las deudas a los gastos y resta lo que se debe de lo que se tiene", () => {
    const summary = financeSummary([
      entry({ kind: "income", amountCents: 200_000, period: "monthly" }),
      entry({ kind: "income", amountCents: 120_000, period: "yearly" }),
      entry({ kind: "expense", amountCents: 80_000, period: "monthly" }),
      entry({ kind: "expense", amountCents: 24_000, period: "yearly" }),
      entry({ kind: "debt", amountCents: 9_000_000, monthlyPaymentCents: 50_000 }),
      entry({ kind: "asset", amountCents: 20_000_000 }),
      entry({ kind: "goal", amountCents: 500_000, savedCents: 100_000 }),
    ]);

    expect(summary).toEqual({ monthlyIncomeCents: 210_000, monthlyExpensesCents: 132_000, monthlyBalanceCents: 78_000, savingsRate: 78_000 / 210_000, assetsCents: 20_000_000, debtsCents: 9_000_000, netWorthCents: 11_000_000 });
    // Sin ingresos no hay porcentaje de ahorro (no se divide entre cero).
    expect(financeSummary([entry({ kind: "expense", amountCents: 1000, period: "monthly" })]).savingsRate).toBeUndefined();
  });

  it("cuántos meses faltan para un objetivo con lo que queda al mes; sin margen, no se calcula", () => {
    const goal = entry({ kind: "goal", amountCents: 500_000, savedCents: 100_000 });
    expect(monthsToGoal(goal, 78_000)).toBe(6);
    expect(monthsToGoal(goal, 0)).toBeUndefined();
    expect(monthsToGoal({ ...goal, savedCents: 600_000 }, 78_000)).toBe(0);
  });
});
