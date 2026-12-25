export { FOLLOW_UP_DAYS, pendingFollowUps } from "@modules/agenda/domain/followUps";

// Preferencia de este navegador (como la guía de Inicio): las invitaciones que ya se cerraron.
const DISMISSED_KEY = "mlm.eventFollowUpsDismissed";

/** Las invitaciones que la persona cerró en este navegador. */
export function readDismissedFollowUps(): string[] {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(DISMISSED_KEY) ?? "[]");
    return Array.isArray(stored) ? stored.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function saveDismissedFollowUps(ids: string[]) {
  try {
    window.localStorage.setItem(DISMISSED_KEY, JSON.stringify(ids.slice(-50)));
  } catch {
    // No es crítico: la invitación volverá a salir en la próxima visita.
  }
}
