import type { Decision, DecisionRepository } from "../domain/Decision.js";

/** Fake para tests — ADR-03 apartado 3.6. En desarrollo y producción, `SupabaseDecisionRepository`. */
export class InMemoryDecisionRepository implements DecisionRepository {
  private readonly decisions = new Map<string, Decision>();

  async findByUserId(userId: string): Promise<Decision[]> {
    return [...this.decisions.values()].filter((decision) => decision.userId === userId);
  }

  async findById(userId: string, decisionId: string): Promise<Decision | undefined> {
    const decision = this.decisions.get(decisionId);
    return decision?.userId === userId ? decision : undefined;
  }

  async save(decision: Decision): Promise<void> {
    this.decisions.set(decision.id, decision);
  }

  async delete(userId: string, decisionId: string): Promise<boolean> {
    if (this.decisions.get(decisionId)?.userId !== userId) return false;
    return this.decisions.delete(decisionId);
  }

  async deleteByUserId(userId: string): Promise<void> {
    for (const [id, decision] of this.decisions) {
      if (decision.userId === userId) this.decisions.delete(id);
    }
  }
}
