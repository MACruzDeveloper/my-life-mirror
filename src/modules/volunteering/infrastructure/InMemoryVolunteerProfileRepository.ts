import type { VolunteerProfile, VolunteerProfileRepository } from "../domain/VolunteerProfile.js";

/** Fake para tests — ADR-03 apartado 3.6. En desarrollo y producción, `SupabaseVolunteerProfileRepository`. */
export class InMemoryVolunteerProfileRepository implements VolunteerProfileRepository {
  private readonly profiles = new Map<string, VolunteerProfile>();

  async findByUserId(userId: string): Promise<VolunteerProfile | undefined> {
    return this.profiles.get(userId);
  }

  async save(profile: VolunteerProfile): Promise<void> {
    this.profiles.set(profile.userId, profile);
  }

  async deleteByUserId(userId: string): Promise<void> {
    this.profiles.delete(userId);
  }
}
