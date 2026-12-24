import type { CatalogUsageRepository } from "../domain/CatalogUsageRepository.js";

/** Fake para tests — ADR-03 apartado 3.6: el uso se le dice; lo borrado queda en `deleted`. */
export class InMemoryCatalogUsageRepository implements CatalogUsageRepository {
  readonly deleted: string[] = [];
  private readonly users: Map<string, number>;

  constructor(users: Map<string, number> = new Map()) {
    this.users = users;
  }

  async countUsers(): Promise<Map<string, number>> {
    return this.users;
  }

  async deleteIfUnused(catalogId: string): Promise<boolean> {
    if (this.users.has(catalogId)) return false;
    this.deleted.push(catalogId);
    return true;
  }
}
