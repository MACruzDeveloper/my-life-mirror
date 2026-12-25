import { dayFromToday, localDate } from "#shared/domain/localDays.js";

export interface MeetingStatus {
  /** El próximo plan del calendario que lleva su nombre. */
  plannedFor?: string;
  /** Cuándo se cumple el tiempo que eligió la persona. */
  dueOn?: string;
  /** Se acerca (o ya ha llegado) y no hay nada apuntado. */
  remind: boolean;
}

/** Lo que hace falta de un contacto: su nombre, cada cuánto y desde cuándo. */
export interface MeetingContact {
  readonly name: string;
  readonly everyDays?: number;
  readonly lastMetOn?: string;
  readonly addedOn: string;
}

/** Las palabras de un texto, sin mayúsculas ni acentos: así "Ana" no aparece dentro de "semana". */
function words(text: string): string {
  const plain = text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  return ` ${plain.split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(" ")} `;
}

/**
 * RF-49: si toca recordar que a la persona le apetecía ver a un contacto. Se
 * cuenta desde la última vez que se vieron ("Hemos quedado" o un plan del
 * calendario que ya pasó) o, si no hay ninguna, desde que lo añadió. Se recuerda
 * una semana antes, o menos si la frecuencia es corta, y solo si no hay ya un
 * plan con su nombre. Se calcula al mirar: no se guarda nada.
 */
export function meetingStatus(contact: MeetingContact, events: readonly { readonly title: string; readonly day: string }[], today: string = dayFromToday(0)): MeetingStatus {
  const name = words(contact.name);
  const days = events.filter((event) => words(event.title).includes(name)).map((event) => event.day).sort();
  const plannedFor = days.find((day) => day >= today);
  const planned = plannedFor ? { plannedFor } : {};
  if (!contact.everyDays) return { ...planned, remind: false };

  // La fecha en que se añadió solo cuenta si no consta que se hayan visto.
  const met = [...(contact.lastMetOn ? [contact.lastMetOn] : []), ...days.filter((day) => day < today)].sort();
  const since = met.at(-1) ?? contact.addedOn;
  const dueOn = dayFromToday(contact.everyDays, localDate(since));
  const notice = Math.min(7, Math.floor(contact.everyDays / 3));
  return { ...planned, dueOn, remind: !plannedFor && today >= dayFromToday(-notice, localDate(dueOn)) };
}
