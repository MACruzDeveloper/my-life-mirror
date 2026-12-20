import type { HabitCounter, HabitCounterRepository } from "../domain/HabitCounter.js";

/** Fake para tests — ADR-03 apartado 3.6. En desarrollo y producción, `SupabaseHabitCounterRepository`. */
export class InMemoryHabitCounterRepository implements HabitCounterRepository {
  private readonly rows = new Map<string, HabitCounter>();

  async findByUserId(userId: string): Promise<HabitCounter[]> {
    return [...this.rows.values()].filter((counter) => counter.userId === userId);
  }

  async find(userId: string, habitKey: string): Promise<HabitCounter | undefined> {
    return this.rows.get(`${userId}:${habitKey}`);
  }

  async save(counter: HabitCounter): Promise<void> {
    this.rows.set(`${counter.userId}:${counter.habitKey}`, counter);
  }

  async delete(userId: string, habitKey: string): Promise<boolean> {
    return this.rows.delete(`${userId}:${habitKey}`);
  }

  async deleteByUserId(userId: string): Promise<void> {
    for (const [key, counter] of this.rows) if (counter.userId === userId) this.rows.delete(key);
  }
}
