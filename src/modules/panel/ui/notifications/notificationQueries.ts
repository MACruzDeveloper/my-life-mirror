import { useEffect } from "react";
import { type QueryKey, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AppNotification } from "@modules/panel/domain/AppNotification";
import { PROFILE_KEY } from "@modules/accounts/ui/queries";
import { FAVORITES_KEY } from "@modules/agenda/ui/favoriteQueries";
import { EVENTS_KEY } from "@modules/agenda/ui/queries";
import { LATEST_SCORES_KEY } from "@modules/assessments/ui/queries";
import { CATEGORIES_KEY } from "@modules/categories/ui/queries";
import { importantDatesKey } from "@modules/family/ui/importantDateQueries";
import { IDEA_REACTIONS_KEY } from "@modules/recommendations/ui/ideaReactions";
import { dayFromToday } from "@modules/recommendations/ui/planDates";
import { getJson } from "@shared/ui/api/getJson";

export const NOTIFICATIONS_KEY = ["notifications"] as const;

/** Las cachés de lo que da avisos: si una cambia, los avisos pueden ser otros. */
const SOURCE_KEYS: readonly QueryKey[] = [EVENTS_KEY, FAVORITES_KEY, importantDatesKey, IDEA_REACTIONS_KEY, LATEST_SCORES_KEY, CATEGORIES_KEY, PROFILE_KEY];

const startsWith = (key: QueryKey, prefix: QueryKey) => prefix.every((part, index) => key[index] === part);

/**
 * Los avisos de la campana, en una sola llamada (`GET /api/agenda/notifications`), con el
 * día de hoy del navegador: el servidor cuenta las fechas en la zona horaria de quien mira.
 */
export function useNotifications() {
  const today = dayFromToday(0);
  return useQuery({ queryKey: [...NOTIFICATIONS_KEY, today], queryFn: ({ signal }) => getJson<AppNotification[]>(`/api/agenda/notifications?today=${today}`, signal) });
}

/**
 * Mantiene los avisos al día sin tocar cada acción: cuando una pantalla cambia a mano la caché
 * de algo que da avisos (`setQueryData`, tras guardar) o la invalida, se invalidan también los
 * avisos. Que otra pantalla cargue esos datos por primera vez no cuenta: no ha cambiado nada.
 */
export function useNotificationsFollowSources() {
  const client = useQueryClient();
  useEffect(
    () =>
      client.getQueryCache().subscribe((event) => {
        if (event.type !== "updated" || !SOURCE_KEYS.some((key) => startsWith(event.query.queryKey, key))) return;
        const changed = event.action.type === "invalidate" || (event.action.type === "success" && event.action.manual === true);
        if (changed) void client.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
      }),
    [client],
  );
}
