import type { LandingContent, LandingContentRepository } from "../domain/LandingContent.js";

/** Fake para tests — ADR-03 apartado 3.6. En desarrollo y producción, `SupabaseLandingContentRepository`. */
export class InMemoryLandingContentRepository implements LandingContentRepository {
  private readonly contents = new Map<string, LandingContent>();

  async findAll(): Promise<LandingContent[]> {
    return [...this.contents.values()];
  }

  async findByCategory(categoryKey: string): Promise<LandingContent | undefined> {
    return this.contents.get(categoryKey);
  }

  async save(content: LandingContent): Promise<void> {
    this.contents.set(content.categoryKey, content);
  }
}
