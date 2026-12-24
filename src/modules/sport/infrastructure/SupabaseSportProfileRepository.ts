import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { SportCompany, SportCurrent, SportDays, SportIntensity, SportProfile, SportProfileRepository } from "../domain/SportProfile.js";

interface SportProfileRow {
  user_id: string;
  current_activity: SportCurrent;
  days_per_week: SportDays;
  company: SportCompany;
  intensity: SportIntensity;
  updated_at: string;
}

/** Adaptador real (migración 0041). Sin test propio: solo mapea filas, como el resto de adaptadores Supabase. */
export class SupabaseSportProfileRepository implements SportProfileRepository {
  private readonly client: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.client = createServiceClient(url, serviceRoleKey);
  }

  async findByUserId(userId: string): Promise<SportProfile | null> {
    const { data, error } = await this.client.from("sport_profiles").select("user_id, current_activity, days_per_week, company, intensity, updated_at").eq("user_id", userId).maybeSingle();
    if (error) throw new Error(`No se pudo leer el punto de partida: ${error.message}`);
    if (!data) return null;
    const row = data as SportProfileRow;
    return { userId: row.user_id, current: row.current_activity, daysPerWeek: row.days_per_week, company: row.company, intensity: row.intensity, updatedAt: new Date(row.updated_at) };
  }

  async save(profile: SportProfile): Promise<void> {
    const { error } = await this.client.from("sport_profiles").upsert({
      user_id: profile.userId,
      current_activity: profile.current,
      days_per_week: profile.daysPerWeek,
      company: profile.company,
      intensity: profile.intensity,
      updated_at: profile.updatedAt.toISOString(),
    });
    if (error) throw new Error(`No se pudo guardar el punto de partida: ${error.message}`);
  }

  async deleteByUserId(userId: string): Promise<void> {
    const { error } = await this.client.from("sport_profiles").delete().eq("user_id", userId);
    if (error) throw new Error(`No se pudo borrar el punto de partida: ${error.message}`);
  }
}
