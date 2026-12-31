import { type Result, ok } from "#shared/domain/Result.js";
import type { Clock } from "#shared/domain/Clock.js";
import type { ValidationError } from "#shared/domain/DomainError.js";
import { isIsoDay, isoDayFrom } from "#shared/domain/isoDay.js";
import { pendingFollowUps } from "#modules/agenda/domain/followUps.js";
import { type MeetingContact, meetingStatus } from "#modules/agenda/domain/meetingReminders.js";
import { type ExpiringData, type RetentionSettings, expiryHorizon, inactiveSince } from "#modules/accounts/domain/DataRetention.js";
import type { UserRole } from "#modules/accounts/domain/UserRole.js";
import { isPendingReview } from "#modules/decisions/domain/Decision.js";
import { IMPORTANT_DATE_NOTICE_DAYS, type ImportantDateKind, nextOccurrence } from "#modules/family/domain/ImportantDate.js";
import type { AppNotification, CategoryRef } from "../domain/AppNotification.js";
import { retentionNotices } from "../domain/retentionNotices.js";
import { type ScoredCategory, staleCategories } from "../domain/staleCategories.js";

/** Lo que mira el aviso de completar el perfil; `null`, todavía sin perfil. */
type ProfileSummary = { avatarKey?: string; occupation?: string; hobbies?: readonly string[] } | null;

interface NotificationEvent {
  id: string;
  title: string;
  day: string;
  categoryIds?: readonly string[];
}
interface NotificationReaction {
  categoryId: string;
  templateKey: string;
  reaction: string;
  plannedFor?: string;
}
interface NotificationFavorite extends MeetingContact {
  id: string;
  kind: string;
}
interface NotificationDecision {
  id: string;
  title: string;
  reviewOn: string;
  outcome?: string;
}
interface NotificationDate {
  id: string;
  title: string;
  kind: ImportantDateKind;
  month: number;
  day: number;
}

interface NotificationSources {
  /** El día de hoy de quien mira ("AAAA-MM-DD", en su zona horaria). */
  today: string;
  now: Date;
  /** Cada categoría de la persona, por su id. */
  categories: Readonly<Record<string, CategoryRef>>;
  events: readonly NotificationEvent[];
  reactions: readonly NotificationReaction[];
  latestScores: readonly ScoredCategory[];
  profile?: ProfileSummary;
  /** RF-49: los favoritos de Vida social; solo cuentan las personas. */
  favorites?: readonly NotificationFavorite[];
  /** RF-49 (Familia): las fechas importantes. */
  importantDates?: readonly NotificationDate[];
  /** RF-51: las decisiones del diario; avisan las que toca revisar. */
  decisions?: readonly NotificationDecision[];
}

/** Sin avatar, profesión ni aficiones: lo que hace la app más suya (y las ideas, más a su medida) está sin descubrir. */
function isProfileBare(profile: ProfileSummary | undefined): boolean {
  if (profile === undefined) return false;
  return !profile?.avatarKey && !profile?.occupation && (profile?.hobbies ?? []).length === 0;
}

const categoryOf = (categories: Readonly<Record<string, CategoryRef>>, categoryId: string): CategoryRef => categories[categoryId] ?? { name: "" };

/**
 * Los avisos, en este orden: completar el perfil (si no tiene avatar,
 * profesión ni aficiones), revisar la nota tras un evento (RF-48), ideas
 * guardadas cuya fecha ha llegado (RF-47), decisiones que toca revisar
 * (RF-51), fechas importantes que llegan esta
 * semana (RF-49, Familia), contactos con los que apetecía quedar y sin nada en
 * el calendario (RF-49) y categorías sin revisar desde hace más de un mes (UX-10).
 * Las invitaciones de eventos cerradas en Inicio se guardan en el navegador:
 * las quita la interfaz (por `eventId`).
 */
export function buildNotifications({ today, now, categories, events, reactions, latestScores, profile, favorites = [], importantDates = [], decisions = [] }: NotificationSources): AppNotification[] {
  const afterEvents: AppNotification[] = pendingFollowUps(events, categories, [], today).map(({ event, categories: refs }) => ({ kind: "event", id: `event:${event.id}`, eventId: event.id, title: event.title, categories: refs, link: "/perfil/entrevista" }));
  const dueIdeas: AppNotification[] = reactions
    .filter((reaction) => reaction.reaction === "saved" && reaction.plannedFor !== undefined && reaction.plannedFor <= today)
    .map((reaction) => ({ kind: "idea", id: `idea:${reaction.categoryId}:${reaction.templateKey}`, category: categoryOf(categories, reaction.categoryId), day: reaction.plannedFor!, link: "/inicio" }));
  // Con el día en el id: si se aplaza («aún no se sabe»), la próxima vez es un aviso nuevo.
  const dueDecisions: AppNotification[] = decisions
    .filter((decision) => isPendingReview(decision, today))
    .sort((a, b) => a.reviewOn.localeCompare(b.reviewOn))
    .map((decision) => ({ kind: "decision", id: `decision:${decision.id}:${decision.reviewOn}`, title: decision.title, link: "/perfil/resultados#decisiones" }));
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
    const recordedAt = latestScores.find((latest) => latest.categoryId === category.categoryId)?.recordedAt;
    // Con la fecha de la nota en el id (la misma que daba la API): si se vuelve a puntuar y vuelve a pasar un mes, es un aviso nuevo.
    const stamp = recordedAt instanceof Date ? recordedAt.toISOString() : (recordedAt ?? "");
    return { kind: "stale", id: `stale:${category.categoryId}:${stamp}`, category: categoryOf(categories, category.categoryId), weeks: category.weeks, link: "/perfil/entrevista" };
  });
  const completeProfile: AppNotification[] = isProfileBare(profile) ? [{ kind: "profile", id: "profile:complete", link: "/perfil" }] : [];
  return [...completeProfile, ...afterEvents, ...dueIdeas, ...dueDecisions, ...dates, ...meetings, ...stale];
}

type ListSource<T> = (userId: string) => Promise<Result<readonly T[], ValidationError>>;

interface Dependencies {
  listEvents: ListSource<NotificationEvent>;
  listFavorites: ListSource<NotificationFavorite>;
  listImportantDates: ListSource<NotificationDate>;
  listIdeaReactions: ListSource<NotificationReaction>;
  listDecisions: ListSource<NotificationDecision>;
  getLatestScores: ListSource<ScoredCategory>;
  /** Todas las categorías de la persona, también las inactivas (un evento puede llevar una). */
  findCategories: (userId: string) => Promise<readonly { id: string; catalogId?: string; name: string }[]>;
  getProfile: (userId: string) => Promise<Result<ProfileSummary | undefined, ValidationError>>;
  /** SEC-07: el plazo de caducidad, lo que se borrará en la próxima semana y las cuentas inactivas (solo para `admin`). */
  getRetention?: (userId: string) => Promise<RetentionSettings | undefined>;
  previewExpiring?: (userId: string, at: Date) => Promise<ExpiringData | undefined>;
  countInactiveAccounts?: (before: Date) => Promise<number>;
  clock: Clock;
}

export interface GetNotificationsInput {
  userId: string;
  /** El día de hoy en el navegador; si no es real o está a más de un día del servidor, se usa el del servidor. */
  today?: string;
  /** El rol de la sesión: el aviso de cuentas inactivas es solo para `admin`. */
  rol?: UserRole;
}

/**
 * Caso de uso de solo lectura — la campana, en una sola llamada: antes, el
 * navegador pedía siete listas al entrar en cualquier pantalla para contar sus
 * avisos. Lee lo de esa persona en paralelo y calcula los avisos con el día de su
 * navegador (las fechas se cuentan en su zona horaria; el servidor está en UTC).
 */
export function createGetNotifications({ listEvents, listFavorites, listImportantDates, listIdeaReactions, listDecisions, getLatestScores, findCategories, getProfile, getRetention, previewExpiring, countInactiveAccounts, clock }: Dependencies) {
  return async function getNotifications({ userId, today, rol }: GetNotificationsInput): Promise<Result<AppNotification[], ValidationError>> {
    const now = clock.now();
    const nearServer = today !== undefined && isIsoDay(today) && today >= isoDayFrom(now, -1) && today <= isoDayFrom(now, 1);
    const [events, favorites, importantDates, reactions, decisions, latestScores, categories, profile, settings, expiring, inactiveAccounts] = await Promise.all([
      listEvents(userId),
      listFavorites(userId),
      listImportantDates(userId),
      listIdeaReactions(userId),
      listDecisions(userId),
      getLatestScores(userId),
      findCategories(userId),
      getProfile(userId),
      getRetention?.(userId),
      previewExpiring?.(userId, expiryHorizon(now)),
      rol === "admin" ? countInactiveAccounts?.(inactiveSince(now)) : undefined,
    ]);
    if (!events.ok) return events;
    if (!favorites.ok) return favorites;
    if (!importantDates.ok) return importantDates;
    if (!reactions.ok) return reactions;
    if (!decisions.ok) return decisions;
    if (!latestScores.ok) return latestScores;
    if (!profile.ok) return profile;

    return ok([
      ...retentionNotices({ settings, expiring, now, inactiveAccounts }),
      ...buildNotifications({
        today: nearServer ? today : isoDayFrom(now),
        now,
        categories: Object.fromEntries(categories.map((category) => [category.id, { ...(category.catalogId ? { catalogId: category.catalogId } : {}), name: category.name }])),
        events: events.value,
        favorites: favorites.value,
        importantDates: importantDates.value,
        reactions: reactions.value,
        decisions: decisions.value,
        latestScores: latestScores.value,
        profile: profile.value ?? null,
      }),
    ]);
  };
}
