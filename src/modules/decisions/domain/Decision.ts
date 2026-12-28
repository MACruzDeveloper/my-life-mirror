import { isIsoDay, isoDayFrom } from "#shared/domain/isoDay.js";
import options from "./catalog/decisionOptions.json" with { type: "json" };

/**
 * RF-51: una decisión del diario. El título es texto libre y privado (como el de
 * los eventos, RF-48): no se envía a la IA, no se comparte y no se analiza
 * (RES-09). Lo demás son respuestas cerradas. La revisión pregunta por separado
 * cómo salió y si se repetiría: salir bien no es lo mismo que decidir bien.
 */
export interface Decision {
  readonly id: string;
  readonly userId: string;
  readonly title: string;
  /** "AAAA-MM-DD": el día en que se decidió. */
  readonly decidedOn: string;
  readonly categoryId?: string;
  /** Qué o a quién tuvo en cuenta: claves de `DECISION_INFLUENCES`. */
  readonly influences: readonly string[];
  /** Cómo decidió: una clave de `DECISION_FEELINGS`. */
  readonly feeling?: string;
  readonly alternatives?: AlternativesAnswer;
  /** "AAAA-MM-DD": desde cuándo se pide la revisión. */
  readonly reviewOn: string;
  readonly outcome?: DecisionOutcome;
  readonly wouldRepeat?: RepeatAnswer;
  readonly reviewedAt?: Date;
  readonly createdAt: Date;
}

/** Contenido curado (CAT-01): las claves en el JSON, los textos en las traducciones. */
export const DECISION_INFLUENCES: readonly string[] = options.influences.map((option) => option.key);
export const DECISION_FEELINGS: readonly string[] = options.feelings.map((option) => option.key);

export const ALTERNATIVES_ANSWERS = ["yes", "no", "notThought"] as const;
export type AlternativesAnswer = (typeof ALTERNATIVES_ANSWERS)[number];
export const DECISION_OUTCOMES = ["good", "mixed", "bad"] as const;
export type DecisionOutcome = (typeof DECISION_OUTCOMES)[number];
/** Las respuestas de la revisión: «aún no se sabe» la aplaza sin guardar resultado. */
export const REVIEW_OUTCOMES = [...DECISION_OUTCOMES, "unknown"] as const;
export type ReviewOutcome = (typeof REVIEW_OUTCOMES)[number];
export const REPEAT_ANSWERS = ["yes", "no", "unsure"] as const;
export type RepeatAnswer = (typeof REPEAT_ANSWERS)[number];

export const MAX_DECISION_TITLE_LENGTH = 120;
export const MAX_DECISIONS_PER_USER = 500;
/** De sobra para la lista: una decisión no tiene por qué tenerlas todas. */
export const MAX_DECISION_INFLUENCES = options.influences.length;

/** Hasta cuánto atrás se puede apuntar una decisión (diez años) y hasta cuándo revisarla (dos). */
const PAST_DAYS = 3653;
const FUTURE_DAYS = 731;

/** Decidida un día real, no del futuro (con un día de margen por la zona horaria) y de los últimos diez años. */
export function isValidDecidedOn(day: string, now: Date): boolean {
  return isIsoDay(day) && day <= isoDayFrom(now, 1) && day >= isoDayFrom(now, -PAST_DAYS);
}

/** La revisión, después de decidir y en los próximos dos años (con un día de margen por la zona horaria). */
export function isValidReviewOn(reviewOn: string, decidedOn: string, now: Date): boolean {
  return isIsoDay(reviewOn) && reviewOn > decidedOn && reviewOn >= isoDayFrom(now, -1) && reviewOn <= isoDayFrom(now, FUTURE_DAYS);
}

/** Espera revisión desde su día y hasta que se revisa. */
export function isPendingReview(decision: { reviewOn: string; outcome?: string }, today: string): boolean {
  return decision.outcome === undefined && decision.reviewOn <= today;
}

/**
 * Lo que dicen juntas las dos respuestas, sin juzgar a la persona: la interfaz lo
 * convierte en una frase. Separa el resultado de la decisión (el resultismo).
 */
export type ReviewReading = "goodAndRight" | "goodButLucky" | "badButRight" | "badAndLearned" | "noted";

export function reviewReading(outcome: DecisionOutcome, wouldRepeat: RepeatAnswer): ReviewReading {
  if (outcome === "good" && wouldRepeat === "yes") return "goodAndRight";
  if (outcome === "good" && wouldRepeat === "no") return "goodButLucky";
  if (outcome === "bad" && wouldRepeat === "yes") return "badButRight";
  if (outcome === "bad" && wouldRepeat === "no") return "badAndLearned";
  return "noted";
}

/** Puerto — ADR-03 apartado 3.3. */
export interface DecisionRepository {
  findByUserId(userId: string): Promise<Decision[]>;
  findById(userId: string, decisionId: string): Promise<Decision | undefined>;
  save(decision: Decision): Promise<void>;
  /** Borra una decisión de ese usuario; `false` si no existía o no era suya. */
  delete(userId: string, decisionId: string): Promise<boolean>;
  /** Borra todas las del usuario (RF-05). Repetible. */
  deleteByUserId(userId: string): Promise<void>;
}
