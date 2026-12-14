import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { LandingContent, LandingContentRepository } from "../domain/LandingContent.js";

interface LandingContentRow {
  category_key: string;
  media_path: string | null;
  song_path: string | null;
  phrases: LandingContent["phrases"];
}

const COLUMNS = "category_key, media_path, song_path, phrases";
const toContent = (row: LandingContentRow): LandingContent => ({ categoryKey: row.category_key, mediaPath: row.media_path ?? undefined, songPath: row.song_path ?? undefined, phrases: row.phrases });

/** Adaptador real (migración 0037). Sin test propio: solo mapea filas, como el resto de adaptadores Supabase. */
export class SupabaseLandingContentRepository implements LandingContentRepository {
  private readonly client: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.client = createServiceClient(url, serviceRoleKey);
  }

  async findAll(): Promise<LandingContent[]> {
    const { data, error } = await this.client.from("landing_content").select(COLUMNS);
    if (error) throw new Error(`No se pudo leer el contenido de las páginas: ${error.message}`);
    return (data as LandingContentRow[]).map(toContent);
  }

  async findByCategory(categoryKey: string): Promise<LandingContent | undefined> {
    const { data, error } = await this.client.from("landing_content").select(COLUMNS).eq("category_key", categoryKey).maybeSingle();
    if (error) throw new Error(`No se pudo leer el contenido de la página: ${error.message}`);
    return data ? toContent(data as LandingContentRow) : undefined;
  }

  async save({ categoryKey, mediaPath, songPath, phrases }: LandingContent): Promise<void> {
    const { error } = await this.client.from("landing_content").upsert({ category_key: categoryKey, media_path: mediaPath ?? null, song_path: songPath ?? null, phrases });
    if (error) throw new Error(`No se pudo guardar el contenido de la página: ${error.message}`);
  }
}
