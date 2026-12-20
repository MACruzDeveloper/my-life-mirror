import type { Footprint, FootprintRepository } from "../domain/Footprint.js";

/** Fake para tests — ADR-03 apartado 3.6. En desarrollo y producción, `SupabaseFootprintRepository`. */
export class InMemoryFootprintRepository implements FootprintRepository {
  private readonly footprints = new Map<string, Footprint>();

  async findByUserId(userId: string): Promise<Footprint | undefined> {
    return this.footprints.get(userId);
  }

  async save(footprint: Footprint): Promise<void> {
    this.footprints.set(footprint.userId, footprint);
  }

  async deleteByUserId(userId: string): Promise<void> {
    this.footprints.delete(userId);
  }
}
