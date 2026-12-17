import type { AdventureWish, AdventureWishRepository } from "../domain/AdventureWish.js";

/** Fake para tests — ADR-03 apartado 3.6. En desarrollo y producción, `SupabaseAdventureWishRepository`. */
export class InMemoryAdventureWishRepository implements AdventureWishRepository {
  private wishes: AdventureWish[] = [];

  async findByUserId(userId: string): Promise<AdventureWish[]> {
    return this.wishes.filter((wish) => wish.userId === userId);
  }

  async add(wish: AdventureWish): Promise<void> {
    if (this.wishes.some((saved) => saved.userId === wish.userId && saved.activityKey === wish.activityKey)) return;
    this.wishes.push(wish);
  }

  async remove(userId: string, activityKey: string): Promise<void> {
    this.wishes = this.wishes.filter((wish) => wish.userId !== userId || wish.activityKey !== activityKey);
  }

  async deleteByUserId(userId: string): Promise<void> {
    this.wishes = this.wishes.filter((wish) => wish.userId !== userId);
  }
}
