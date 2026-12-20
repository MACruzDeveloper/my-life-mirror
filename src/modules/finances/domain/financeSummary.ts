import type { FinanceEntry } from "./FinanceEntry.js";

export interface FinanceSummary {
  monthlyIncomeCents: number;
  /** Gastos, más la cuota mensual de las deudas. */
  monthlyExpensesCents: number;
  monthlyBalanceCents: number;
  /** Parte de los ingresos que queda cada mes (0,2 = 20 %); sin ingresos, no hay. */
  savingsRate?: number;
  assetsCents: number;
  debtsCents: number;
  netWorthCents: number;
}

/** Lo que hace falta de cada fila: vale tanto la del servidor como la que ve la pantalla. */
type SummaryEntry = Pick<FinanceEntry, "kind" | "amountCents" | "period" | "monthlyPaymentCents">;

const monthly = (entry: SummaryEntry) => (entry.period === "yearly" ? entry.amountCents / 12 : entry.amountCents);
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

/** RF-49 (Finanzas): el resumen de "Tu dinero", todo pasado a cada mes. Los objetivos no cuentan. */
export function financeSummary(entries: readonly SummaryEntry[]): FinanceSummary {
  const ofKind = (kind: FinanceEntry["kind"]) => entries.filter((entry) => entry.kind === kind);
  const monthlyIncomeCents = Math.round(sum(ofKind("income").map(monthly)));
  const debts = ofKind("debt");
  const monthlyExpensesCents = Math.round(sum(ofKind("expense").map(monthly)) + sum(debts.map((debt) => debt.monthlyPaymentCents ?? 0)));
  const monthlyBalanceCents = monthlyIncomeCents - monthlyExpensesCents;
  const assetsCents = sum(ofKind("asset").map((asset) => asset.amountCents));
  const debtsCents = sum(debts.map((debt) => debt.amountCents));
  return {
    monthlyIncomeCents,
    monthlyExpensesCents,
    monthlyBalanceCents,
    ...(monthlyIncomeCents > 0 ? { savingsRate: monthlyBalanceCents / monthlyIncomeCents } : {}),
    assetsCents,
    debtsCents,
    netWorthCents: assetsCents - debtsCents,
  };
}

/** Meses para llegar a un objetivo apartando lo que sobra cada mes; sin margen, no se calcula. */
export function monthsToGoal(goal: Pick<FinanceEntry, "amountCents" | "savedCents">, monthlyBalanceCents: number): number | undefined {
  const missing = goal.amountCents - (goal.savedCents ?? 0);
  if (missing <= 0) return 0;
  if (monthlyBalanceCents <= 0) return undefined;
  return Math.ceil(missing / monthlyBalanceCents);
}
