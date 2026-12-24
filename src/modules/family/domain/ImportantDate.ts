/**
 * RF-49 (Familia): "Fechas importantes". Un día que vuelve cada año: un
 * cumpleaños, un aniversario, un día para recordar a alguien, el de una
 * mascota. Solo día y mes (nunca el año: no hace falta la edad de nadie) y un
 * título libre y privado, que puede ser de otra persona: lo mínimo, no se
 * envía a la IA, no se comparte y no se analiza (RES-09). La campana avisa
 * unos días antes, como hacen las redes sociales.
 */
export const IMPORTANT_DATE_KINDS = ["birthday", "anniversary", "remembrance", "pet", "other"] as const;
export type ImportantDateKind = (typeof IMPORTANT_DATE_KINDS)[number];

export const MAX_IMPORTANT_DATE_TITLE_LENGTH = 60;
/** De sobra para la familia y las amistades cercanas; la lista que se devuelve tiene límite. */
export const MAX_IMPORTANT_DATES = 100;
/** La campana avisa desde estos días antes hasta el mismo día. */
export const IMPORTANT_DATE_NOTICE_DAYS = 7;

export interface ImportantDate {
  readonly id: string;
  readonly userId: string;
  readonly title: string;
  readonly kind: ImportantDateKind;
  readonly month: number;
  readonly day: number;
  readonly createdAt: Date;
}

/** Días de cada mes en un año bisiesto: el 29 de febrero vale. */
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function isValidDayOfYear(month: number, day: number): boolean {
  return Number.isInteger(month) && Number.isInteger(day) && month >= 1 && month <= 12 && day >= 1 && day <= DAYS_IN_MONTH[month - 1];
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function isoDay(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Ese día en ese año; un 29 de febrero, el 28 si el año no es bisiesto. */
function inYear(year: number, month: number, day: number): string {
  return isoDay(year, month, month === 2 && day === 29 && !isLeapYear(year) ? 28 : day);
}

/** La próxima vez que llega (hoy incluido) desde `today` (AAAA-MM-DD, el día de la persona) y cuántos días faltan. */
export function nextOccurrence(month: number, day: number, today: string): { day: string; daysUntil: number } {
  const year = Number(today.slice(0, 4));
  const thisYear = inYear(year, month, day);
  const next = thisYear >= today ? thisYear : inYear(year + 1, month, day);
  const daysUntil = Math.round((Date.parse(`${next}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);
  return { day: next, daysUntil };
}

/** Puerto — ADR-03 apartado 3.3. */
export interface ImportantDateRepository {
  findByUserId(userId: string): Promise<ImportantDate[]>;
  save(date: ImportantDate): Promise<void>;
  /** Borra una fecha de esa persona; `false` si no existía o no era suya. */
  delete(userId: string, id: string): Promise<boolean>;
  /** RF-05. Repetible. */
  deleteByUserId(userId: string): Promise<void>;
}
