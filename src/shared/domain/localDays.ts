/**
 * RF-47 / RF-48: días sin hora ("AAAA-MM-DD") contados en la zona horaria de quien mira.
 * En el navegador es la suya; en el servidor (UTC), las cuentas parten del día que manda
 * el navegador (`localDate(today)`), así que salen igual.
 */

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** El día local de hoy (o de `now`), desplazado los días que se pidan. */
export function dayFromToday(offsetDays = 0, now: Date = new Date()): string {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offsetDays);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Medianoche local de un día "AAAA-MM-DD". */
export function localDate(isoDay: string): Date {
  const [year, month, day] = isoDay.split("-").map(Number);
  return new Date(year, month - 1, day);
}
