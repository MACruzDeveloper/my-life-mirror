import { isIsoDay, isoDayFrom } from "#shared/domain/isoDay.js";

/** Lo que se puede guardar en Favoritos. */
export const FAVORITE_KINDS = ["person", "place", "plan", "practice"] as const;
export type FavoriteKind = (typeof FAVORITE_KINDS)[number];

/** Cada cuánto apetece ver a una persona, en días: semana, dos semanas, mes, tres meses, medio año. */
export const MEETING_FREQUENCIES = [7, 14, 30, 90, 180] as const;
export type MeetingFrequency = (typeof MEETING_FREQUENCIES)[number];

/** Cada cuánto apetece una práctica (meditar, yoga…), en días: cada día, cada dos o tres, semana, mes. */
export const PRACTICE_FREQUENCIES = [1, 3, 7, 30] as const;
export type PracticeFrequency = (typeof PRACTICE_FREQUENCIES)[number];

/** Los que llevan frecuencia y última vez, con sus frecuencias. Los sitios y los planes no llevan. */
const FREQUENCIES: Partial<Record<FavoriteKind, readonly (MeetingFrequency | PracticeFrequency)[]>> = { person: MEETING_FREQUENCIES, practice: PRACTICE_FREQUENCIES };

export function frequenciesOf(kind: FavoriteKind): readonly (MeetingFrequency | PracticeFrequency)[] {
  return FREQUENCIES[kind] ?? [];
}

/** Los que son lo propio de una sola página. Los sitios y los planes van en todas. */
const ONLY_IN: Partial<Record<FavoriteKind, string>> = { person: "vidaSocial", practice: "espiritualidad" };

export function belongsTo(kind: FavoriteKind, categoryKey: string): boolean {
  return (ONLY_IN[kind] ?? categoryKey) === categoryKey;
}

/**
 * RF-49: lo que la persona guarda en la página de una categoría: un sitio o un
 * plan favorito y, según la página, una persona (Vida social) o una práctica
 * (Espiritualidad). Puede ser un dato de otra persona o de una categoría
 * sensible, así que se guarda lo mínimo (un nombre) y es privado: no se envía a
 * la IA, no se comparte y no se analiza (RES-09). No cambia ninguna puntuación (RN-04).
 */
export interface Favorite {
  readonly id: string;
  readonly userId: string;
  readonly kind: FavoriteKind;
  /** La página en la que se guardó (clave del catálogo de categorías). */
  readonly categoryKey: string;
  readonly name: string;
  /** Solo en personas y prácticas, si la persona usuaria lo quiere. */
  readonly everyDays?: MeetingFrequency | PracticeFrequency;
  /** La última vez, "AAAA-MM-DD": que se vieron ("Hemos quedado") o que lo hizo ("Hecho hoy"). Solo en personas y prácticas. */
  readonly lastMetOn?: string;
  readonly createdAt: Date;
}

export const MAX_FAVORITE_NAME_LENGTH = 60;
export const MAX_FAVORITES_PER_USER = 100;

/** Un día real que ya ha llegado; con un día de margen, porque el servidor va en UTC y la persona puede ir por delante. */
export function isValidMeetingDay(value: string, now: Date): boolean {
  return isIsoDay(value) && value <= isoDayFrom(now, 1);
}

/** Puerto — ADR-03 apartado 3.3. */
export interface FavoriteRepository {
  findByUserId(userId: string): Promise<Favorite[]>;
  save(favorite: Favorite): Promise<void>;
  /** Borra uno de ese usuario; `false` si no existía o no era suyo. */
  delete(userId: string, favoriteId: string): Promise<boolean>;
  /** Borra todos los del usuario (RF-05). Repetible. */
  deleteByUserId(userId: string): Promise<void>;
}
