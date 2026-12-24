import type { WorkProfile, WorkProfileRepository } from "../domain/WorkProfile.js";

/** Fake para tests — ADR-03 apartado 3.6. En desarrollo y producción, `SupabaseWorkProfileRepository`. */
export class InMemoryWorkProfileRepository implements WorkProfileRepository {
  private readonly rows = new Map<string, WorkProfile>();

  async findByUserId(userId: string): Promise<WorkProfile | undefined> {
    return this.rows.get(userId);
  }

  async save(profile: WorkProfile): Promise<void> {
    this.rows.set(profile.userId, profile);
  }

  async deleteByUserId(userId: string): Promise<void> {
    this.rows.delete(userId);
  }
}
