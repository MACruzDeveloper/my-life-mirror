import { randomUUID } from "node:crypto";
import { type Result, err, ok } from "#shared/domain/Result.js";
import type { Clock } from "#shared/domain/Clock.js";
import { isoDayFrom } from "#shared/domain/isoDay.js";
import { NotFoundError, ValidationError } from "#shared/domain/DomainError.js";
import {
  MAX_LEARNING_GOALS,
  MAX_LEARNING_TITLE_LENGTH,
  type LearningGoal,
  type LearningGoalRepository,
  isLearningKind,
  isLearningStatus,
  isValidDueOn,
} from "../domain/LearningGoal.js";

export interface LearningGoalInput {
  userId: string;
  kind: string;
  title: string;
  status: string;
  dueOn?: string;
}

/** Lo que ve la interfaz: sin el usuario ni la fecha de alta. */
export type LearningGoalView = Omit<LearningGoal, "userId" | "createdAt">;

function toView({ id, kind, title, status, dueOn, achievedOn }: LearningGoal): LearningGoalView {
  return { id, kind, title, status, ...(dueOn !== undefined ? { dueOn } : {}), ...(achievedOn !== undefined ? { achievedOn } : {}) };
}

type GoalFields = Pick<LearningGoal, "kind" | "title" | "status" | "dueOn">;

function toFields(input: LearningGoalInput): Result<GoalFields, ValidationError> {
  const title = input.title.trim();
  if (!isLearningKind(input.kind)) return err(new ValidationError("Unknown kind"));
  if (!isLearningStatus(input.status)) return err(new ValidationError("Unknown status"));
  if (title.length === 0 || title.length > MAX_LEARNING_TITLE_LENGTH) return err(new ValidationError(`Title must be 1-${MAX_LEARNING_TITLE_LENGTH} characters`));
  if (input.dueOn !== undefined && !isValidDueOn(input.dueOn)) return err(new ValidationError("Invalid date"));
  return ok({ kind: input.kind, title, status: input.status, ...(input.dueOn !== undefined ? { dueOn: input.dueOn } : {}) });
}

/** El día del logro: el que ya tenía si sigue conseguido; hoy si se acaba de conseguir; ninguno si no. */
function achievedOnFor(fields: GoalFields, previous: string | undefined, clock: Clock): { achievedOn?: string } {
  if (fields.status !== "achieved") return {};
  return { achievedOn: previous ?? isoDayFrom(clock.now()) };
}

/** Caso de uso — RF-49 (Formación): añadir un reto de aprendizaje. */
export function createAddLearningGoal({ learningGoalRepository, clock }: { learningGoalRepository: LearningGoalRepository; clock: Clock }) {
  return async function addLearningGoal(input: LearningGoalInput): Promise<Result<LearningGoalView, ValidationError>> {
    const userId = input.userId.trim();
    const fields = toFields(input);
    if (!fields.ok) return fields;
    if ((await learningGoalRepository.findByUserId(userId)).length >= MAX_LEARNING_GOALS) return err(new ValidationError("Too many goals"));

    const goal: LearningGoal = { id: randomUUID(), userId, ...fields.value, ...achievedOnFor(fields.value, undefined, clock), createdAt: clock.now() };
    await learningGoalRepository.save(goal);
    return ok(toView(goal));
  };
}

/** Caso de uso — RF-49 (Formación): cambiar un reto propio (el reto entero, con su estado). */
export function createUpdateLearningGoal({ learningGoalRepository, clock }: { learningGoalRepository: LearningGoalRepository; clock: Clock }) {
  return async function updateLearningGoal(input: LearningGoalInput & { id: string }): Promise<Result<LearningGoalView, ValidationError | NotFoundError>> {
    const userId = input.userId.trim();
    const fields = toFields(input);
    if (!fields.ok) return fields;
    const current = (await learningGoalRepository.findByUserId(userId)).find((goal) => goal.id === input.id.trim());
    if (!current) return err(new NotFoundError("Goal not found"));

    const goal: LearningGoal = { id: current.id, userId, ...fields.value, ...achievedOnFor(fields.value, current.achievedOn, clock), createdAt: current.createdAt };
    await learningGoalRepository.save(goal);
    return ok(toView(goal));
  };
}

/** Caso de uso — RF-49 (Formación): todos los retos, en el orden en que se añadieron. */
export function createListLearningGoals(learningGoalRepository: LearningGoalRepository) {
  return async function listLearningGoals(userId: string): Promise<Result<LearningGoalView[], never>> {
    const goals = await learningGoalRepository.findByUserId(userId.trim());
    return ok(goals.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()).map(toView));
  };
}

/** Caso de uso — RF-49 (Formación): borrar un reto propio. */
export function createDeleteLearningGoal(learningGoalRepository: LearningGoalRepository) {
  return async function deleteLearningGoal(input: { userId: string; id: string }): Promise<Result<void, NotFoundError>> {
    const deleted = await learningGoalRepository.delete(input.userId.trim(), input.id.trim());
    return deleted ? ok(undefined) : err(new NotFoundError("Goal not found"));
  };
}
