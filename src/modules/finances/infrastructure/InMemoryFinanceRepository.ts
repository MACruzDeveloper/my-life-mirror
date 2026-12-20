import type { FinanceEntry, FinanceRepository } from "../domain/FinanceEntry.js";

/** Fake para tests — ADR-03 apartado 3.6. En desarrollo y producción, `SupabaseFinanceRepository`. */
export class InMemoryFinanceRepository implements FinanceRepository {
  private readonly entries = new Map<string, FinanceEntry>();

  async findByUserId(userId: string): Promise<FinanceEntry[]> {
    return [...this.entries.values()].filter((entry) => entry.userId === userId);
  }

  async save(entry: FinanceEntry): Promise<void> {
    this.entries.set(entry.id, entry);
  }

  async delete(userId: string, entryId: string): Promise<boolean> {
    if (this.entries.get(entryId)?.userId !== userId) return false;
    return this.entries.delete(entryId);
  }

  async deleteByUserId(userId: string): Promise<void> {
    for (const [id, entry] of this.entries) {
      if (entry.userId === userId) this.entries.delete(id);
    }
  }
}
