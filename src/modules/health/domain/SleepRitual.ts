/**
 * RF-49 (Salud): "Tu ritual para dormir". Los pasos de la noche, con su hora
 * (decisión del autor, 20 dic.: un ritual le ayudó con el insomnio). Dentro de
 * Salud: solo con ella activa; privado, nunca a la IA.
 */
export const MAX_RITUAL_STEPS = 8;
export const MAX_RITUAL_LABEL_LENGTH = 60;

export interface RitualStep {
  /** "HH:MM", de 00:00 a 23:59. */
  readonly time: string;
  readonly label: string;
}

export interface SleepRitual {
  readonly userId: string;
  /** Ordenados como una noche (ver `sortAsNight`). */
  readonly steps: readonly RitualStep[];
  readonly updatedAt: Date;
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isRitualTime(time: string): boolean {
  return TIME.test(time);
}

/** Minutos desde el mediodía: así las 00:15 van después de las 23:30. */
function minutesIntoNight(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return ((hours - 12 + 24) % 24) * 60 + minutes;
}

/** Los pasos en el orden de una noche: de la tarde a la madrugada. */
export function sortAsNight(steps: readonly RitualStep[]): RitualStep[] {
  return [...steps].sort((a, b) => minutesIntoNight(a.time) - minutesIntoNight(b.time));
}

/** Puerto — ADR-03 apartado 3.3. Una fila por persona. */
export interface SleepRitualRepository {
  findByUserId(userId: string): Promise<SleepRitual | undefined>;
  save(ritual: SleepRitual): Promise<void>;
  /** RF-05. Repetible. */
  deleteByUserId(userId: string): Promise<void>;
}
