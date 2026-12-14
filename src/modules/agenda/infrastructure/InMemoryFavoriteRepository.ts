import type { Favorite, FavoriteRepository } from "../domain/Favorite.js";

/** Fake para tests — ADR-03 apartado 3.6. En desarrollo y producción, `SupabaseFavoriteRepository`. */
export class InMemoryFavoriteRepository implements FavoriteRepository {
  private readonly favorites = new Map<string, Favorite>();

  async findByUserId(userId: string): Promise<Favorite[]> {
    return [...this.favorites.values()].filter((favorite) => favorite.userId === userId);
  }

  async save(favorite: Favorite): Promise<void> {
    this.favorites.set(favorite.id, favorite);
  }

  async delete(userId: string, favoriteId: string): Promise<boolean> {
    if (this.favorites.get(favoriteId)?.userId !== userId) return false;
    return this.favorites.delete(favoriteId);
  }

  async deleteByUserId(userId: string): Promise<void> {
    for (const [id, favorite] of this.favorites) {
      if (favorite.userId === userId) this.favorites.delete(id);
    }
  }
}
