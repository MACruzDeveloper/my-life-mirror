import { isIsoDay } from "#shared/domain/isoDay.js";

/**
 * RF-49 (Finanzas): una fila de "Tu dinero": un ingreso, un gasto, algo que se
 * tiene, algo que se debe o un objetivo de ahorro. Solo cantidades y nombres
 * que escribe la persona: nunca cuentas bancarias ni datos para entrar en
 * ellas. Es privado: no se envía a la IA, no se comparte y no se analiza; las
 * recomendaciones, si llegan, serán reglas fijas, nunca consejo financiero.
 * Las cantidades van en céntimos (enteros), para no arrastrar decimales.
 */
export interface FinanceEntry {
  readonly id: string;
  readonly userId: string;
  readonly kind: FinanceKind;
  readonly name: string;
  readonly amountCents: number;
  /** Ingresos y gastos: cada mes o cada año. */
  readonly period?: FinancePeriod;
  /** Deudas: la cuota de cada mes, que cuenta como gasto. */
  readonly monthlyPaymentCents?: number;
  /** Objetivos: lo ahorrado hasta ahora. */
  readonly savedCents?: number;
  /** Objetivos: para cuándo (AAAA-MM-DD). */
  readonly dueOn?: string;
  readonly createdAt: Date;
}

export const FINANCE_KINDS = ["income", "expense", "asset", "debt", "goal"] as const;
export type FinanceKind = (typeof FINANCE_KINDS)[number];

export const FINANCE_PERIODS = ["monthly", "yearly"] as const;
export type FinancePeriod = (typeof FINANCE_PERIODS)[number];

export const MAX_FINANCE_NAME_LENGTH = 60;
/** Mil millones de euros: de sobra para una persona, y lejos de lo que un número de JavaScript guarda exacto. */
export const MAX_FINANCE_AMOUNT_CENTS = 100_000_000_000;
/** Una tabla personal, no una contabilidad: de sobra, y la lista que se devuelve tiene límite. */
export const MAX_FINANCE_ENTRIES = 200;

export function isFinanceKind(value: string): value is FinanceKind {
  return (FINANCE_KINDS as readonly string[]).includes(value);
}

export function isFinancePeriod(value: string): value is FinancePeriod {
  return (FINANCE_PERIODS as readonly string[]).includes(value);
}

/** Céntimos enteros, de cero al máximo. */
export function isValidAmount(cents: number): boolean {
  return Number.isInteger(cents) && cents >= 0 && cents <= MAX_FINANCE_AMOUNT_CENTS;
}

export function isValidDueDate(value: string): boolean {
  return isIsoDay(value);
}

/** Puerto — ADR-03 apartado 3.3. */
export interface FinanceRepository {
  findByUserId(userId: string): Promise<FinanceEntry[]>;
  save(entry: FinanceEntry): Promise<void>;
  /** Borra una fila de ese usuario; `false` si no existía o no era suya. */
  delete(userId: string, entryId: string): Promise<boolean>;
  /** Borra todas las del usuario (RF-05). Repetible. */
  deleteByUserId(userId: string): Promise<void>;
}
