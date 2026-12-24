import type { RelationshipProfile, RelationshipProfileRepository } from "../domain/RelationshipProfile.js";

/** Fake para tests — ADR-03 apartado 3.6. En desarrollo y producción, `SupabaseRelationshipProfileRepository`. */
export class InMemoryRelationshipProfileRepository implements RelationshipProfileRepository {
  private readonly profiles = new Map<string, RelationshipProfile>();

  async findByUserId(userId: string): Promise<RelationshipProfile | undefined> {
    return this.profiles.get(userId);
  }

  async save(profile: RelationshipProfile): Promise<void> {
    this.profiles.set(profile.userId, profile);
  }

  async deleteByUserId(userId: string): Promise<void> {
    this.profiles.delete(userId);
  }
}
