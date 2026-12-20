import type { LearningGoal, LearningGoalRepository } from "../domain/LearningGoal.js";

/** Fake para tests — ADR-03 apartado 3.6. En desarrollo y producción, `SupabaseLearningGoalRepository`. */
export class InMemoryLearningGoalRepository implements LearningGoalRepository {
  private readonly goals = new Map<string, LearningGoal>();

  async findByUserId(userId: string): Promise<LearningGoal[]> {
    return [...this.goals.values()].filter((goal) => goal.userId === userId);
  }

  async save(goal: LearningGoal): Promise<void> {
    this.goals.set(goal.id, goal);
  }

  async delete(userId: string, goalId: string): Promise<boolean> {
    if (this.goals.get(goalId)?.userId !== userId) return false;
    return this.goals.delete(goalId);
  }

  async deleteByUserId(userId: string): Promise<void> {
    for (const [id, goal] of this.goals) {
      if (goal.userId === userId) this.goals.delete(id);
    }
  }
}
