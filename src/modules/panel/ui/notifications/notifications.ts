import type { EventDto } from "@modules/agenda/ui/calendarMonth";
import { pendingFollowUps } from "@modules/agenda/ui/followUps";
import type { FavoriteDto } from "@modules/agenda/ui/favoriteQueries";
import { meetingStatus } from "@modules/agenda/ui/meetingReminders";
import type { IdeaReactionDto } from "@modules/recommendations/ui/ideaReactions";
import { dayFromToday } from "@modules/recommendations/ui/planDates";
import { type ScoredCategory, staleCategories } from "../home/staleCategories";
import { IMPORTANT_DATE_NOTICE_DAYS, type ImportantDateKind, nextOccurrence } from "@modules/family/domain/ImportantDate";
import type { ImportantDateDto } from "@modules/family/ui/importantDateQueries";

/**
 * Un aviso de la campana. Reúne los que la app ya daba en Inicio y el de
 * quedar con un contacto (RF-49); ninguno sale de la app (sin correo ni notificaciones
 * del sistema, RF-22 sigue fuera de alcance). `id` es estable: sirve para
 * saber cuáles ya se vieron.
 */
export type AppNotification =
  | { kind: "event"; id: string; title: string; categories: string[]; link: string }
  | { kind: "idea"; id: string; category: string; day: string; link: string }
  | { kind: "stale"; id: string; category: string; weeks: number; link: string }
  | { kind: "meet"; id: string; name: string; everyDays: number; link: string }
  | { kind: "date"; id: string; title: string; dateKind: ImportantDateKind; daysUntil: number; link: string }
  | { kind: "profile"; id: string; link: string };

/** Lo que mira el aviso de completar el perfil; `null`, todavía sin perfil; `undefined`, aún no ha llegado. */
type ProfileSummary = { avatarKey?: string; occupation?: string; hobbies?: readonly string[] } | null | undefined;

interface NotificationSources {
  now: Date;
  /** Nombre de cada categoría por id, en el idioma de la interfaz. */
  categoryNames: Record<string, string>;
  events: readonly EventDto[];
  /** Las invitaciones de eventos que ya se cerraron en Inicio. */
  dismissedFollowUps: readonly string[];
  reactions: readonly IdeaReactionDto[];
  latestScores: readonly ScoredCategory[];
  profile?: ProfileSummary;
  /** RF-49: los favoritos de Vida social; solo cuentan las personas. */
  favorites?: readonly FavoriteDto[];
  /** RF-49 (Familia): las fechas importantes. */
  importantDates?: readonly ImportantDateDto[];
}

/** Sin avatar, profesión ni aficiones: lo que hace la app más suya (y las ideas, más a su medida) está sin descubrir. */
function isProfileBare(profile: ProfileSummary): boolean {
  if (profile === undefined) return false;
  return !profile?.avatarKey && !profile?.occupation && (profile?.hobbies ?? []).length === 0;
}

/**
 * Los avisos, en este orden: completar el perfil (si no tiene avatar,
 * profesión ni aficiones), revisar la nota tras un evento (RF-48), ideas
 * guardadas cuya fecha ha llegado (RF-47), contactos con los que apetecía quedar, fechas importantes que llegan esta semana (RF-49, Familia) y
 * sin nada en el calendario (RF-49) y categorías sin revisar desde hace
 * más de un mes (UX-10).
 */
export function buildNotifications({ now, categoryNames, events, dismissedFollowUps, reactions, latestScores, profile, favorites = [], importantDates = [] }: NotificationSources): AppNotification[] {
  const today = dayFromToday(0, now);
  const afterEvents: AppNotification[] = pendingFollowUps(events, categoryNames, dismissedFollowUps, now).map(({ event, categories }) => ({ kind: "event", id: `event:${event.id}`, title: event.title, categories, link: "/perfil/entrevista" }));
  const dueIdeas: AppNotification[] = reactions
    .filter((reaction) => reaction.reaction === "saved" && reaction.plannedFor !== undefined && reaction.plannedFor <= today)
    .map((reaction) => ({ kind: "idea", id: `idea:${reaction.categoryId}:${reaction.templateKey}`, category: categoryNames[reaction.categoryId] ?? "", day: reaction.plannedFor!, link: "/inicio" }));
  const meetings: AppNotification[] = favorites.flatMap((contact): AppNotification[] => {
    const { remind, dueOn } = meetingStatus(contact, events, today);
    // Con la fecha en el id: después de verse, la próxima vez es un aviso nuevo.
    return contact.kind === "person" && contact.everyDays && remind ? [{ kind: "meet", id: `meet:${contact.id}:${dueOn}`, name: contact.name, everyDays: contact.everyDays, link: "/categorias/vidaSocial#contactos" }] : [];
  });
  // Con el día en el id: cada año es un aviso nuevo, como en las redes sociales.
  const dates: AppNotification[] = importantDates
    .map((date) => ({ date, next: nextOccurrence(date.month, date.day, today) }))
    .filter(({ next }) => next.daysUntil <= IMPORTANT_DATE_NOTICE_DAYS)
    .sort((a, b) => a.next.daysUntil - b.next.daysUntil)
    .map(({ date, next }) => ({ kind: "date", id: `date:${date.id}:${next.day}`, title: date.title, dateKind: date.kind, daysUntil: next.daysUntil, link: "/categorias/familia#fechas" }));
  const stale: AppNotification[] = staleCategories(latestScores, now).map((category) => {
    const recordedAt = latestScores.find((latest) => latest.categoryId === category.categoryId)?.recordedAt ?? "";
    // Con la fecha de la nota en el id: si se vuelve a puntuar y vuelve a pasar un mes, es un aviso nuevo.
    return { kind: "stale", id: `stale:${category.categoryId}:${recordedAt}`, category: category.categoryName, weeks: category.weeks, link: "/perfil/entrevista" };
  });
  const completeProfile: AppNotification[] = isProfileBare(profile) ? [{ kind: "profile", id: "profile:complete", link: "/perfil" }] : [];
  return [...completeProfile, ...afterEvents, ...dueIdeas, ...dates, ...meetings, ...stale];
}
