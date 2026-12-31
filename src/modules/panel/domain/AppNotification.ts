import type { ImportantDateKind } from "#modules/family/domain/ImportantDate.js";

/** Una categoría en un aviso: la interfaz la nombra por su id del catálogo, en su idioma; si no lo tiene, con su nombre. */
export interface CategoryRef {
  catalogId?: string;
  name: string;
}

/**
 * Un aviso de la campana. Reúne los que la app ya daba en Inicio y los de las
 * páginas de categoría (RF-49); ninguno sale de la app (sin correo ni
 * notificaciones del sistema, RF-22 sigue fuera de alcance). `id` es estable:
 * sirve para saber cuáles ya se vieron (en el navegador).
 */
export type AppNotification =
  | { kind: "event"; id: string; eventId: string; title: string; categories: CategoryRef[]; link: string }
  | { kind: "idea"; id: string; category: CategoryRef; day: string; link: string }
  | { kind: "stale"; id: string; category: CategoryRef; weeks: number; link: string }
  | { kind: "meet"; id: string; name: string; everyDays: number; link: string }
  | { kind: "decision"; id: string; title: string; link: string }
  | { kind: "date"; id: string; title: string; dateKind: ImportantDateKind; daysUntil: number; link: string }
  | { kind: "profile"; id: string; link: string }
  /** SEC-07: lo que se borrará hasta `until` (de antes de `before`), con el plazo elegido. */
  | { kind: "expiry"; id: string; notes: number; experiences: number; decisions: number; until: string; before: string; link: string }
  /** SEC-07: a una cuenta que ya existía, el plazo nuevo y el día de su primer borrado. */
  | { kind: "retention"; id: string; months: number; from: string; link: string }
  /** SEC-07: solo al administrador, cuántas cuentas llevan 12 meses sin actividad. */
  | { kind: "inactive"; id: string; count: number; link: string };
