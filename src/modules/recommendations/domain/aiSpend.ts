/**
 * ADM-07: el gasto de la IA y el saldo estimado. Una llamada real a la API, sin nada
 * de la persona: para qué era, el modelo, los tokens y su coste estimado.
 */
export interface AiCallCost {
  /** Para qué era (`writer`, `reviewer`, `suggester`). */
  label: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
  costUsd: number;
  createdAt: Date;
}

/** El saldo que el administrador vio en la consola de Anthropic, y cuándo lo apuntó. */
export interface BalanceCheck {
  id: string;
  balanceUsd: number;
  checkedAt: Date;
}

/** Por debajo, el panel avisa de recargar. */
export const LOW_BALANCE_USD = 1;
/** Tope de un saldo apuntado: más es un error al escribirlo. */
export const MAX_BALANCE_USD = 10_000;

export interface AiSpendSummary {
  month: { from: Date; calls: number; totalUsd: number; byLabel: { label: string; calls: number; costUsd: number }[] };
  /** Sin ningún saldo apuntado, no hay estimación. */
  balance?: { checkedUsd: number; checkedAt: Date; spentSinceUsd: number; estimatedUsd: number; low: boolean };
  /** Los apuntes, del más reciente al más antiguo. */
  checks: BalanceCheck[];
}

/** El primer instante del mes en curso, en UTC (como la consola de Anthropic). */
export function monthStart(now: Date): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

const sum = (calls: AiCallCost[]) => calls.reduce((total, call) => total + call.costUsd, 0);

/** `calls`: al menos las del mes y las posteriores al último apunte. */
export function summarizeAiSpend(calls: AiCallCost[], checks: BalanceCheck[], now: Date): AiSpendSummary {
  const from = monthStart(now);
  const thisMonth = calls.filter((call) => call.createdAt >= from);
  const byLabel = new Map<string, { label: string; calls: number; costUsd: number }>();
  for (const call of thisMonth) {
    const entry = byLabel.get(call.label) ?? { label: call.label, calls: 0, costUsd: 0 };
    byLabel.set(call.label, { ...entry, calls: entry.calls + 1, costUsd: entry.costUsd + call.costUsd });
  }

  const sorted = [...checks].sort((a, b) => b.checkedAt.getTime() - a.checkedAt.getTime());
  const [latest] = sorted;
  const spentSinceUsd = latest ? sum(calls.filter((call) => call.createdAt >= latest.checkedAt)) : 0;
  const estimatedUsd = latest ? latest.balanceUsd - spentSinceUsd : 0;

  return {
    month: { from, calls: thisMonth.length, totalUsd: sum(thisMonth), byLabel: [...byLabel.values()].sort((a, b) => b.costUsd - a.costUsd) },
    ...(latest ? { balance: { checkedUsd: latest.balanceUsd, checkedAt: latest.checkedAt, spentSinceUsd, estimatedUsd, low: estimatedUsd < LOW_BALANCE_USD } } : {}),
    checks: sorted,
  };
}

/** Puerto: dónde se guardan las llamadas y los saldos apuntados (Supabase; en memoria en los tests). */
export interface AiSpendRepository {
  record(call: AiCallCost): Promise<void>;
  callsSince(from: Date): Promise<AiCallCost[]>;
  /** Los últimos apuntes, del más reciente al más antiguo. */
  listBalanceChecks(): Promise<BalanceCheck[]>;
  addBalanceCheck(check: BalanceCheck): Promise<void>;
  /** `false` si no existía. */
  deleteBalanceCheck(id: string): Promise<boolean>;
}
