import type { SleepRitual, SleepRitualRepository } from "../domain/SleepRitual.js";

/** Fake para tests — ADR-03 apartado 3.6. En desarrollo y producción, `SupabaseSleepRitualRepository`. */
export class InMemorySleepRitualRepository implements SleepRitualRepository {
  private readonly rows = new Map<string, SleepRitual>();

  async findByUserId(userId: string): Promise<SleepRitual | undefined> {
    return this.rows.get(userId);
  }

  async save(ritual: SleepRitual): Promise<void> {
    this.rows.set(ritual.userId, ritual);
  }

  async deleteByUserId(userId: string): Promise<void> {
    this.rows.delete(userId);
  }
}
