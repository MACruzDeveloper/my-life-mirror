import type { ImportantDate, ImportantDateRepository } from "../domain/ImportantDate.js";

/** Fake para tests — ADR-03 apartado 3.6. En desarrollo y producción, `SupabaseImportantDateRepository`. */
export class InMemoryImportantDateRepository implements ImportantDateRepository {
  private dates: ImportantDate[] = [];

  async findByUserId(userId: string): Promise<ImportantDate[]> {
    return this.dates.filter((date) => date.userId === userId);
  }

  async save(date: ImportantDate): Promise<void> {
    this.dates = [...this.dates.filter((saved) => saved.id !== date.id), date];
  }

  async delete(userId: string, id: string): Promise<boolean> {
    const before = this.dates.length;
    this.dates = this.dates.filter((date) => !(date.userId === userId && date.id === id));
    return this.dates.length < before;
  }

  async deleteByUserId(userId: string): Promise<void> {
    this.dates = this.dates.filter((date) => date.userId !== userId);
  }
}
