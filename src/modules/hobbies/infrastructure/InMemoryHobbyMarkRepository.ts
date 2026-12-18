import type { HobbyMark, HobbyMarkRepository } from "../domain/HobbyMark.js";

/** Fake para tests — ADR-03 apartado 3.6. En desarrollo y producción, `SupabaseHobbyMarkRepository`. */
export class InMemoryHobbyMarkRepository implements HobbyMarkRepository {
  private marks: HobbyMark[] = [];

  async findByUserId(userId: string): Promise<HobbyMark[]> {
    return this.marks.filter((mark) => mark.userId === userId);
  }

  async save(mark: HobbyMark): Promise<void> {
    const index = this.marks.findIndex((saved) => saved.userId === mark.userId && saved.hobbyKey === mark.hobbyKey);
    if (index === -1) this.marks.push(mark);
    else this.marks[index] = { ...this.marks[index], mark: mark.mark };
  }

  async remove(userId: string, hobbyKey: string): Promise<void> {
    this.marks = this.marks.filter((mark) => mark.userId !== userId || mark.hobbyKey !== hobbyKey);
  }

  async deleteByUserId(userId: string): Promise<void> {
    this.marks = this.marks.filter((mark) => mark.userId !== userId);
  }
}
