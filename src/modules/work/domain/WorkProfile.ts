import dreamJobs from "./catalog/dreamJobs.json" with { type: "json" };

/**
 * RF-49 (Trabajo): la situación laboral, dónde se ve la persona en 5, 10 y 20
 * años y su trabajo soñado (decisiones del autor, 20 dic. 2026). La situación
 * decide qué variante de cada bloque se ve y en qué orden. No es un dato
 * sensible; nunca se pregunta por la empresa ni por el sueldo. Privado, no va a
 * la IA ni se comparte.
 */
export const WORK_STATUSES = ["employed", "selfEmployed", "jobSeeking", "studying", "caring", "retired"] as const;
export type WorkStatus = (typeof WORK_STATUSES)[number];

export const HORIZONS = ["five", "ten", "twenty"] as const;
export type Horizon = (typeof HORIZONS)[number];

export const FUTURE_DIRECTIONS = ["same", "grow", "change", "ownProject", "lessWork", "unsure"] as const;
export type FutureDirection = (typeof FUTURE_DIRECTIONS)[number];

/** Una nota corta por plazo: lo que la persona quiera escribir, solo para ella. */
export const MAX_FUTURE_NOTE_LENGTH = 120;

export interface FuturePlan {
  readonly direction?: FutureDirection;
  readonly note?: string;
}

/** Un trabajo soñado y sus tres acercamientos, cada uno en una página (CAT-01). Textos en `trabajo.sueno.lista.<clave>`. */
export interface DreamJob {
  readonly key: string;
  readonly steps: readonly string[];
}

export const DREAM_JOBS = dreamJobs as readonly DreamJob[];

export interface WorkProfile {
  readonly userId: string;
  readonly status?: WorkStatus;
  readonly future: Partial<Record<Horizon, FuturePlan>>;
  readonly dreamJob?: string;
  readonly updatedAt: Date;
}

/** Con trabajo (por cuenta ajena o propia) o sin responder: la variante "con trabajo" de los bloques. */
export function hasJob(status: WorkStatus | undefined): boolean {
  return status === undefined || status === "employed" || status === "selfEmployed";
}

/** Puerto — ADR-03 apartado 3.3. Una fila por persona. */
export interface WorkProfileRepository {
  findByUserId(userId: string): Promise<WorkProfile | undefined>;
  /** Crea o sustituye la de esa persona. */
  save(profile: WorkProfile): Promise<void>;
  /** RF-05. Repetible. */
  deleteByUserId(userId: string): Promise<void>;
}
