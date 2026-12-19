/** Un día del año, sin año. */
export interface MonthDay {
  month: number;
  day: number;
}

/**
 * RF-49: si `now` (hora local de la persona) cae entre `from` y `to`, los dos
 * incluidos. Si `to` va antes que `from` en el calendario, la temporada cruza
 * el cambio de año (del 1 de diciembre al 6 de enero).
 */
export function isInSeason(now: Date, { from, to }: { from: MonthDay; to: MonthDay }): boolean {
  const value = (now.getMonth() + 1) * 100 + now.getDate();
  const start = from.month * 100 + from.day;
  const end = to.month * 100 + to.day;
  return start <= end ? value >= start && value <= end : value >= start || value <= end;
}
