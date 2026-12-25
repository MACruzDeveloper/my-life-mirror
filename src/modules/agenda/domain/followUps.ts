import { dayFromToday, localDate } from "#shared/domain/localDays.js";

/** Hasta cuántos días después de un evento se invita a revisar la nota. */
export const FOLLOW_UP_DAYS = 14;

/** Lo que hace falta de un evento para saber si invita a revisar la nota. */
export interface FollowUpEvent {
  readonly id: string;
  readonly day: string;
  readonly categoryIds?: readonly string[];
}

/**
 * RF-48: los eventos que piden revisar la nota: con alguna categoría que siga
 * existiendo (en `categories`, que da lo que se devuelve de cada una), desde su
 * día y durante 14 días, y sin cerrar. La nota nunca cambia sola: solo se invita.
 */
export function pendingFollowUps<E extends FollowUpEvent, C>(events: readonly E[], categories: Readonly<Record<string, C>>, dismissed: readonly string[], today: string = dayFromToday(0)): { event: E; categories: C[] }[] {
  const firstDay = dayFromToday(-FOLLOW_UP_DAYS, localDate(today));
  return events.flatMap((event) => {
    const found = (event.categoryIds ?? []).flatMap((categoryId) => (Object.hasOwn(categories, categoryId) ? [categories[categoryId]] : []));
    return found.length > 0 && event.day <= today && event.day >= firstDay && !dismissed.includes(event.id) ? [{ event, categories: found }] : [];
  });
}
