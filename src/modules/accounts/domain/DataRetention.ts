/**
 * SEC-07: lo antiguo se borra solo. Cada persona elige cuánto se guardan sus
 * notas, experiencias y decisiones; `null` es «nunca». El borrado lo hace la
 * base (`public.expire_data`, migración 0068) y busca solo por fechas. Ver
 * docs/user-stories/SEC-07-caducidad-de-los-datos.md.
 */
export const RETENTION_MONTHS = [3, 6, 12] as const;
export type RetentionMonths = (typeof RETENTION_MONTHS)[number];

/** Lo mínimo es lo normal: el plazo de las cuentas nuevas (y de las que ya existían, desde la migración). */
export const DEFAULT_RETENTION_MONTHS: RetentionMonths = 12;

/** Días de antelación del aviso de la campana. */
export const EXPIRY_NOTICE_DAYS = 7;

/** Sin actividad en estos meses, el administrador puede borrar la cuenta (no se borra sola). */
export const INACTIVE_AFTER_MONTHS = 12;

export function isRetentionMonths(value: number): value is RetentionMonths {
  return (RETENTION_MONTHS as readonly number[]).includes(value);
}

export interface RetentionSettings {
  readonly months: RetentionMonths | null;
  /** Cuentas que ya existían: nada se borra antes de este día (30 días tras publicar SEC-07). */
  readonly graceUntil?: Date;
}

/** Lo que se borrará hasta un momento dado: cuánto de cada cosa, de antes de qué fecha y cuándo se borra lo primero. */
export interface ExpiringData {
  readonly notes: number;
  readonly experiences: number;
  readonly decisions: number;
  readonly before: Date;
  readonly firstOn: Date;
}

/** `months` meses antes; si ese día no existe (31 de marzo menos un mes), el último del mes, como hace Postgres con un `interval`. */
function monthsBefore(date: Date, months: number): Date {
  const result = new Date(date);
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() - months);
  const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate();
  result.setUTCDate(Math.min(date.getUTCDate(), lastDay));
  return result;
}

/** Una cuenta sin actividad desde antes de este momento es inactiva. */
export function inactiveSince(now: Date): Date {
  return monthsBefore(now, INACTIVE_AFTER_MONTHS);
}

/** Hasta cuándo mira el aviso: lo que se borrará en la próxima semana. */
export function expiryHorizon(now: Date): Date {
  return new Date(now.getTime() + EXPIRY_NOTICE_DAYS * 86_400_000);
}
