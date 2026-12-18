import { isIsoDay } from "#shared/domain/isoDay.js";

/**
 * RF-49 (Formación): un reto de aprendizaje: un idioma, un curso, una carrera,
 * una FP, una oposición, un certificado, un carné, un libro para aprender o un
 * instrumento, con una fecha límite si la persona quiere y su estado. Cuando se consigue queda
 * como un logro, con su día. El título es texto libre y privado, como el de los
 * eventos (RF-48): no se envía a la IA, no se comparte y no se analiza (RES-09).
 * Un reto nunca cambia una puntuación (RN-04).
 */
export interface LearningGoal {
  readonly id: string;
  readonly userId: string;
  readonly kind: LearningKind;
  readonly title: string;
  readonly status: LearningStatus;
  /** Para cuándo (AAAA-MM-DD), si la persona se pone una fecha. */
  readonly dueOn?: string;
  /** El día en que se marcó como conseguido (AAAA-MM-DD); lo pone el servidor. */
  readonly achievedOn?: string;
  readonly createdAt: Date;
}

export const LEARNING_KINDS = ["language", "course", "degree", "vocational", "publicExam", "certificate", "license", "book", "instrument"] as const;
export type LearningKind = (typeof LEARNING_KINDS)[number];

export const LEARNING_STATUSES = ["pending", "inProgress", "achieved"] as const;
export type LearningStatus = (typeof LEARNING_STATUSES)[number];

export const MAX_LEARNING_TITLE_LENGTH = 80;
/** De sobra para toda una vida de retos, y la lista que se devuelve tiene límite. */
export const MAX_LEARNING_GOALS = 200;

export function isLearningKind(value: string): value is LearningKind {
  return (LEARNING_KINDS as readonly string[]).includes(value);
}

export function isLearningStatus(value: string): value is LearningStatus {
  return (LEARNING_STATUSES as readonly string[]).includes(value);
}

export function isValidDueOn(value: string): boolean {
  return isIsoDay(value);
}

/** Puerto — ADR-03 apartado 3.3. */
export interface LearningGoalRepository {
  findByUserId(userId: string): Promise<LearningGoal[]>;
  save(goal: LearningGoal): Promise<void>;
  /** Borra un reto de ese usuario; `false` si no existía o no era suyo. */
  delete(userId: string, goalId: string): Promise<boolean>;
  /** Borra todos los del usuario (RF-05). Repetible. */
  deleteByUserId(userId: string): Promise<void>;
}
