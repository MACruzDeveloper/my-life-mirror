import type { ExpiringData, RetentionMonths, RetentionSettings } from "./DataRetention.js";

/**
 * Puerto — SEC-07. Vive en la tabla `profiles`, pero aparte de `ProfileRepository`: guardar el perfil
 * no toca el plazo ni la última actividad.
 */
export interface DataRetentionRepository {
  /** `undefined` si la cuenta no tiene perfil. */
  getSettings(userId: string): Promise<RetentionSettings | undefined>;
  /** `false` si la cuenta no tiene perfil. */
  setMonths(userId: string, months: RetentionMonths | null): Promise<boolean>;
  /** Lo que se habrá borrado en `at` y aún sigue ahí; `undefined` si nada (o con el plazo en «nunca»). */
  previewExpiring(userId: string, at: Date): Promise<ExpiringData | undefined>;
  /** Apunta `now` como última actividad, solo si la anterior es de antes de `notBefore`. */
  recordActivity(userId: string, now: Date, notBefore: Date): Promise<void>;
  /** La última actividad de cada cuenta (para el panel de administración). */
  lastActivity(): Promise<ReadonlyMap<string, Date>>;
  /** Cuántas cuentas no tienen actividad desde `before`. */
  countInactive(before: Date): Promise<number>;
}
