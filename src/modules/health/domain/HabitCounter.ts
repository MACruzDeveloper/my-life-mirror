/**
 * RF-49 (Salud, fase 2): "Días sin". Un contador por cada hábito que la persona
 * quiere dejar (de los de "Lo que te gustaría cambiar"): desde qué día y, si
 * quiere, cuánto gastaba al día. Una recaída no lo pone a cero (decisión del
 * autor, 20 dic. 2026): resta su día del total y la racha empieza de nuevo. Dato
 * de salud: solo con Salud activa; privado, nunca a la IA.
 */
export interface HabitCounter {
  readonly userId: string;
  /** Clave de un hábito de tipo `change` del catálogo. */
  readonly habitKey: string;
  /** "YYYY-MM-DD". */
  readonly startedOn: string;
  /** Lo que gastaba al día, en céntimos. */
  readonly dailyCostCents?: number;
  /** Los días con recaída, "YYYY-MM-DD", sin repetir y en orden. */
  readonly slips: readonly string[];
  readonly updatedAt: Date;
}

/** Hasta 100 € al día: más es casi seguro un error al escribir. */
export const MAX_DAILY_COST_CENTS = 10_000;
/** Un contador puede empezar hasta 10 años atrás. */
export const MAX_COUNTER_YEARS = 10;
export const MAX_SLIPS = 1000;

const DAY_MS = 86_400_000;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Una fecha "YYYY-MM-DD" que existe (no el 30 de febrero). */
export function isCalendarDate(value: string): boolean {
  if (!DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Días enteros de `from` a `to` (fechas "YYYY-MM-DD"); negativo si `to` va antes. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);
}

/** La fecha "YYYY-MM-DD" de un instante, en UTC, más `offset` días. */
export function isoDay(instant: Date, offset = 0): string {
  return new Date(instant.getTime() + offset * DAY_MS).toISOString().slice(0, 10);
}

export interface CounterSummary {
  /** Días desde que empezó. */
  days: number;
  /** Los mismos, menos los de recaída. */
  daysWithout: number;
  /** Días desde la última recaída (o desde el inicio). */
  streak: number;
  /** Lo que no ha gastado en los días sin. */
  savedCents: number;
}

/** El resumen de un contador a fecha de `today` ("YYYY-MM-DD", el día de la persona): lo calcula la interfaz. */
export function counterSummary(counter: { startedOn: string; slips: readonly string[]; dailyCostCents?: number }, today: string): CounterSummary {
  const days = Math.max(0, daysBetween(counter.startedOn, today));
  const slips = counter.slips.filter((slip) => slip >= counter.startedOn && slip <= today);
  const daysWithout = Math.max(0, days - slips.length);
  const lastSlip = slips.at(-1);
  const streak = lastSlip ? Math.max(0, daysBetween(lastSlip, today)) : days;
  return { days, daysWithout, streak, savedCents: daysWithout * (counter.dailyCostCents ?? 0) };
}

/** Puerto — ADR-03 apartado 3.3. Uno por persona y hábito. */
export interface HabitCounterRepository {
  findByUserId(userId: string): Promise<HabitCounter[]>;
  find(userId: string, habitKey: string): Promise<HabitCounter | undefined>;
  /** Crea o sustituye el de esa persona y ese hábito. */
  save(counter: HabitCounter): Promise<void>;
  /** `false` si no existía. */
  delete(userId: string, habitKey: string): Promise<boolean>;
  /** RF-05. Repetible. */
  deleteByUserId(userId: string): Promise<void>;
}
