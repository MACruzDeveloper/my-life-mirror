import type { FamilyProfile, FamilyProfileRepository } from "../domain/FamilyProfile.js";

/** Fake para tests — ADR-03 apartado 3.6. En desarrollo y producción, `SupabaseFamilyProfileRepository`. */
export class InMemoryFamilyProfileRepository implements FamilyProfileRepository {
  private readonly profiles = new Map<string, FamilyProfile>();

  async findByUserId(userId: string): Promise<FamilyProfile | undefined> {
    return this.profiles.get(userId);
  }

  async save(profile: FamilyProfile): Promise<void> {
    this.profiles.set(profile.userId, profile);
  }

  async deleteByUserId(userId: string): Promise<void> {
    this.profiles.delete(userId);
  }
}
