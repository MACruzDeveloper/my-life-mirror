import type { SportProfile, SportProfileRepository } from "../domain/SportProfile.js";

/** Fake para tests — ADR-03 apartado 3.6. En desarrollo y producción, `SupabaseSportProfileRepository`. */
export class InMemorySportProfileRepository implements SportProfileRepository {
  private readonly profiles = new Map<string, SportProfile>();

  async findByUserId(userId: string): Promise<SportProfile | null> {
    return this.profiles.get(userId) ?? null;
  }

  async save(profile: SportProfile): Promise<void> {
    this.profiles.set(profile.userId, profile);
  }

  async deleteByUserId(userId: string): Promise<void> {
    this.profiles.delete(userId);
  }
}
