import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { RelationshipProfile, RelationshipProfileRepository, RelationshipStatus } from "../domain/RelationshipProfile.js";

interface RelationshipProfileRow {
  user_id: string;
  status: RelationshipStatus;
  since_year: number | null;
  updated_at: string;
}

/** Adaptador real (migración 0046). Sin test propio: solo mapea filas, como el resto de adaptadores Supabase. */
export class SupabaseRelationshipProfileRepository implements RelationshipProfileRepository {
  private readonly client: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.client = createServiceClient(url, serviceRoleKey);
  }

  async findByUserId(userId: string): Promise<RelationshipProfile | undefined> {
    const { data, error } = await this.client.from("relationship_profiles").select("user_id, status, since_year, updated_at").eq("user_id", userId).maybeSingle();
    if (error) throw new Error(`No se pudo leer la situación: ${error.message}`);
    if (!data) return undefined;
    const row = data as RelationshipProfileRow;
    return { userId: row.user_id, status: row.status, ...(row.since_year !== null ? { sinceYear: row.since_year } : {}), updatedAt: new Date(row.updated_at) };
  }

  async save(profile: RelationshipProfile): Promise<void> {
    const { error } = await this.client
      .from("relationship_profiles")
      .upsert({ user_id: profile.userId, status: profile.status, since_year: profile.sinceYear ?? null, updated_at: profile.updatedAt.toISOString() }, { onConflict: "user_id" });
    if (error) throw new Error(`No se pudo guardar la situación: ${error.message}`);
  }

  async deleteByUserId(userId: string): Promise<void> {
    const { error } = await this.client.from("relationship_profiles").delete().eq("user_id", userId);
    if (error) throw new Error(`No se pudo borrar la situación: ${error.message}`);
  }
}
