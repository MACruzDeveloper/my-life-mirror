import { isIsoDay, isoDayFrom } from "#shared/domain/isoDay.js";

/** Lo que se puede guardar en Favoritos. */
export const FAVORITE_KINDS = ["person", "place", "plan"] as const;
export type FavoriteKind = (typeof FAVORITE_KINDS)[number];

/** Cada cuánto apetece ver a una persona, en días: semana, dos semanas, mes, tres meses, medio año. */
export const MEETING_FREQUENCIES = [7, 14, 30, 90, 180] as const;
export type MeetingFrequency = (typeof MEETING_FREQUENCIES)[number];

/**
 * RF-49 (Vida social): una persona, un sitio o un plan favorito. Puede ser un
 * dato de otra persona, así que se guarda lo mínimo (un nombre o un apodo) y es
 * privado: no se envía a la IA, no se comparte y no se analiza (RES-09). No
 * cambia ninguna puntuación (RN-04).
 */
export interface Favorite {
  readonly id: string;
  readonly userId: string;
  readonly kind: FavoriteKind;
  readonly name: string;
  /** Solo en las personas, si la persona usuaria lo quiere. */
  readonly everyDays?: MeetingFrequency;
  /** La última vez que se vieron, "AAAA-MM-DD" ("Hemos quedado"). Solo en las personas. */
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
