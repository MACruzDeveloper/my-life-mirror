import { randomUUID } from "node:crypto";
import { type Result, err, ok } from "#shared/domain/Result.js";
import type { Clock } from "#shared/domain/Clock.js";
import { NotFoundError, ValidationError } from "#shared/domain/DomainError.js";
import type { CategoryRepository } from "#modules/categories/domain/CategoryRepository.js";
import {
  ALTERNATIVES_ANSWERS,
  type AlternativesAnswer,
  DECISION_FEELINGS,
  DECISION_INFLUENCES,
  type Decision,
  type DecisionRepository,
  MAX_DECISIONS_PER_USER,
  MAX_DECISION_TITLE_LENGTH,
  REPEAT_ANSWERS,
  type RepeatAnswer,
  type ReviewOutcome,
  isValidDecidedOn,
  isValidReviewOn,
} from "../domain/Decision.js";

export interface AddDecisionInput {
  userId: string;
  title: string;
  decidedOn: string;
  reviewOn: string;
  categoryId?: string;
  influences?: readonly string[];
  feeling?: string;
  alternatives?: string;
}

export interface ReviewDecisionInput {
  userId: string;
  decisionId: string;
  outcome: ReviewOutcome;
  wouldRepeat?: RepeatAnswer;
  /** Con «aún no se sabe»: cuándo volver a preguntar (el navegador la cuenta en su día). */
  nextReviewOn?: string;
}

/** Lo que ve la interfaz: sin el usuario, que ya se sabe; las fechas, como texto. */
export interface DecisionView {
  id: string;
  title: string;
  decidedOn: string;
  categoryId?: string;
  influences: string[];
  feeling?: string;
  alternatives?: AlternativesAnswer;
  reviewOn: string;
  outcome?: Decision["outcome"];
  wouldRepeat?: RepeatAnswer;
  reviewedAt?: string;
}

function toView(decision: Decision): DecisionView {
  return {
    id: decision.id,
    title: decision.title,
    decidedOn: decision.decidedOn,
    ...(decision.categoryId ? { categoryId: decision.categoryId } : {}),
    influences: [...decision.influences],
    ...(decision.feeling ? { feeling: decision.feeling } : {}),
    ...(decision.alternatives ? { alternatives: decision.alternatives } : {}),
    reviewOn: decision.reviewOn,
    ...(decision.outcome ? { outcome: decision.outcome } : {}),
    ...(decision.wouldRepeat ? { wouldRepeat: decision.wouldRepeat } : {}),
    ...(decision.reviewedAt ? { reviewedAt: decision.reviewedAt.toISOString() } : {}),
  };
}

const isAlternativesAnswer = (value: string): value is AlternativesAnswer => (ALTERNATIVES_ANSWERS as readonly string[]).includes(value);

/** Caso de uso — RF-51: apuntar una decisión. La categoría, si se indica, tiene que ser de la persona. */
export function createAddDecision({ decisionRepository, categoryRepository, clock }: { decisionRepository: DecisionRepository; categoryRepository: CategoryRepository; clock: Clock }) {
  return async function addDecision(input: AddDecisionInput): Promise<Result<DecisionView, NotFoundError | ValidationError>> {
    const userId = input.userId.trim();
    const title = input.title.trim();
    if (title.length === 0 || title.length > MAX_DECISION_TITLE_LENGTH) return err(new ValidationError(`Title must have between 1 and ${MAX_DECISION_TITLE_LENGTH} characters`));
    const influences = [...new Set(input.influences ?? [])];
    if (influences.some((influence) => !DECISION_INFLUENCES.includes(influence))) return err(new ValidationError("Unknown influence"));
    if (input.feeling !== undefined && !DECISION_FEELINGS.includes(input.feeling)) return err(new ValidationError("Unknown feeling"));
    if (input.alternatives !== undefined && !isAlternativesAnswer(input.alternatives)) return err(new ValidationError("Unknown alternatives answer"));
    const now = clock.now();
    if (!isValidDecidedOn(input.decidedOn, now)) return err(new ValidationError("Decision day must be a real date, not in the future"));
    if (!isValidReviewOn(input.reviewOn, input.decidedOn, now)) return err(new ValidationError("Review day must be after the decision and within two years"));
    const categoryId = input.categoryId?.trim() || undefined;
    if (categoryId && !(await categoryRepository.findById(userId, categoryId))) return err(new NotFoundError("Category not found"));
    if ((await decisionRepository.findByUserId(userId)).length >= MAX_DECISIONS_PER_USER) return err(new ValidationError("Too many decisions"));

    const decision: Decision = {
      id: randomUUID(),
      userId,
      title,
      decidedOn: input.decidedOn,
      ...(categoryId ? { categoryId } : {}),
      influences,
      ...(input.feeling ? { feeling: input.feeling } : {}),
      ...(input.alternatives ? { alternatives: input.alternatives as AlternativesAnswer } : {}),
      reviewOn: input.reviewOn,
      createdAt: now,
    };
    await decisionRepository.save(decision);
    return ok(toView(decision));
  };
}

/** Caso de uso — RF-51: las decisiones de la persona, la más reciente primero. */
export function createListDecisions(decisionRepository: DecisionRepository) {
  return async function listDecisions(userId: string): Promise<Result<DecisionView[], never>> {
    const decisions = await decisionRepository.findByUserId(userId.trim());
    return ok([...decisions].sort((a, b) => b.decidedOn.localeCompare(a.decidedOn) || b.createdAt.getTime() - a.createdAt.getTime()).map(toView));
  };
}

/**
 * Caso de uso — RF-51: revisar una decisión propia: cómo salió y si se repetiría.
 * «Aún no se sabe» solo la aplaza. Se puede volver a revisar: cambia la revisión, no la decisión.
 */
export function createReviewDecision({ decisionRepository, clock }: { decisionRepository: DecisionRepository; clock: Clock }) {
  return async function reviewDecision(input: ReviewDecisionInput): Promise<Result<DecisionView, NotFoundError | ValidationError>> {
    const decision = await decisionRepository.findById(input.userId.trim(), input.decisionId.trim());
    if (!decision) return err(new NotFoundError("Decision not found"));
    const now = clock.now();

    if (input.outcome === "unknown") {
      if (!input.nextReviewOn || !isValidReviewOn(input.nextReviewOn, decision.decidedOn, now)) return err(new ValidationError("A later review day is needed"));
      // Aplazar deja la decisión sin revisar, aunque antes tuviera respuestas.
      const postponed: Decision = { ...decision, outcome: undefined, wouldRepeat: undefined, reviewedAt: undefined, reviewOn: input.nextReviewOn };
      await decisionRepository.save(postponed);
      return ok(toView(postponed));
    }

    if (!input.wouldRepeat || !(REPEAT_ANSWERS as readonly string[]).includes(input.wouldRepeat)) return err(new ValidationError("Say whether you would decide the same"));
    const reviewed: Decision = { ...decision, outcome: input.outcome, wouldRepeat: input.wouldRepeat, reviewedAt: now };
    await decisionRepository.save(reviewed);
    return ok(toView(reviewed));
  };
}

/** Caso de uso — RF-51: borrar una decisión propia. */
export function createDeleteDecision(decisionRepository: DecisionRepository) {
  return async function deleteDecision(input: { userId: string; decisionId: string }): Promise<Result<void, NotFoundError>> {
    const deleted = await decisionRepository.delete(input.userId.trim(), input.decisionId.trim());
    return deleted ? ok(undefined) : err(new NotFoundError("Decision not found"));
  };
}
