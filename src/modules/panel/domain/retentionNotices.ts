import { isoDayFrom } from "#shared/domain/isoDay.js";
import { type ExpiringData, type RetentionSettings, expiryHorizon } from "#modules/accounts/domain/DataRetention.js";
import type { AppNotification } from "./AppNotification.js";

const PRIVACY_LINK = "/perfil/datos";

interface RetentionSources {
  settings?: RetentionSettings;
  /** Lo que se habrá borrado dentro de una semana (`expiryHorizon`). */
  expiring?: ExpiringData;
  now: Date;
  /** Solo para el administrador: cuántas cuentas llevan 12 meses sin actividad. */
  inactiveAccounts?: number;
}

/**
 * SEC-07, los avisos de la campana:
 * - al administrador, cuántas cuentas llevan 12 meses sin actividad (las borra él desde el panel);
 * - lo que se va a borrar en la próxima semana. El id lleva el día en que se borra lo primero: cambia
 *   cuando eso ya se ha borrado y llega lo siguiente, no cada día;
 * - a una cuenta que ya existía, el plazo nuevo y cuándo será su primer borrado (mientras no llegue).
 */
export function retentionNotices({ settings, expiring, now, inactiveAccounts = 0 }: RetentionSources): AppNotification[] {
  const notices: AppNotification[] = [];
  if (inactiveAccounts > 0) notices.push({ kind: "inactive", id: `inactive:${inactiveAccounts}`, count: inactiveAccounts, link: "/admin" });
  if (!settings?.months) return notices;

  if (expiring && expiring.notes + expiring.experiences + expiring.decisions > 0) {
    const { notes, experiences, decisions } = expiring;
    notices.push({
      kind: "expiry",
      id: `expiry:${isoDayFrom(expiring.firstOn)}`,
      notes,
      experiences,
      decisions,
      until: isoDayFrom(expiryHorizon(now)),
      before: isoDayFrom(expiring.before),
      link: PRIVACY_LINK,
    });
  }
  if (settings.graceUntil && settings.graceUntil > now) notices.push({ kind: "retention", id: "retention:intro", months: settings.months, from: isoDayFrom(settings.graceUntil), link: PRIVACY_LINK });
  return notices;
}
