import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { HelpWay, VolunteerCause, VolunteerProfile, VolunteerProfileRepository } from "../domain/VolunteerProfile.js";

interface VolunteerProfileRow {
  user_id: string;
  causes: VolunteerCause[];
  way: HelpWay | null;
  updated_at: string;
}

/** Adaptador real (migración 0052). Sin test propio: solo mapea filas, como el resto de adaptadores Supabase. */
export class SupabaseVolunteerProfileRepository implements VolunteerProfileRepository {
  private readonly client: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.client = createServiceClient(url, serviceRoleKey);
  }

  async findByUserId(userId: string): Promise<VolunteerProfile | undefined> {
    const { data, error } = await this.client.from("volunteer_profiles").select("user_id, causes, way, updated_at").eq("user_id", userId).maybeSingle();
    if (error) throw new Error(`No se pudo leer cómo quiere ayudar: ${error.message}`);
    if (!data) return undefined;
    const row = data as VolunteerProfileRow;
    return { userId: row.user_id, causes: row.causes, ...(row.way ? { way: row.way } : {}), updatedAt: new Date(row.updated_at) };
  }

  async save(profile: VolunteerProfile): Promise<void> {
    const { error } = await this.client.from("volunteer_profiles").upsert({ user_id: profile.userId, causes: profile.causes, way: profile.way ?? null, updated_at: profile.updatedAt.toISOString() }, { onConflict: "user_id" });
    if (error) throw new Error(`No se pudo guardar cómo quiere ayudar: ${error.message}`);
  }

  async deleteByUserId(userId: string): Promise<void> {
    const { error } = await this.client.from("volunteer_profiles").delete().eq("user_id", userId);
    if (error) throw new Error(`No se pudo borrar cómo quiere ayudar: ${error.message}`);
  }
}
