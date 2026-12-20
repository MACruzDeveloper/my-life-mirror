import type { HealthHabits, HealthHabitsRepository } from "../domain/HealthHabits.js";

/** Fake para tests — ADR-03 apartado 3.6. En desarrollo y producción, `SupabaseHealthHabitsRepository`. */
export class InMemoryHealthHabitsRepository implements HealthHabitsRepository {
  private readonly rows = new Map<string, HealthHabits>();

  async findByUserId(userId: string): Promise<HealthHabits | undefined> {
    return this.rows.get(userId);
  }

  async save(habits: HealthHabits): Promise<void> {
    this.rows.set(habits.userId, habits);
  }

  async deleteByUserId(userId: string): Promise<void> {
    this.rows.delete(userId);
  }
}
