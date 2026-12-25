/** RF-47 / RF-48: días sin hora en la zona horaria de quien mira la pantalla (ver `localDays`). */
export { dayFromToday } from "@shared/domain/localDays";

/** "20 de octubre" / "20 October": día y mes, y el año solo si no es el actual. */
export function formatDay(isoDay: string, language: string, now: Date = new Date()): string {
  const [year, month, day] = isoDay.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(language, { day: "numeric", month: "long", ...(year !== now.getFullYear() ? { year: "numeric" } : {}) });
}
