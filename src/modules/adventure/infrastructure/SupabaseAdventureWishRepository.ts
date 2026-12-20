import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { AdventureWish, AdventureWishRepository } from "../domain/AdventureWish.js";

interface AdventureWishRow {
  user_id: string;
  activity_key: string;
  created_at: string;
}

/** Adaptador real (migración 0042). Sin test propio: solo mapea filas, como el resto de adaptadores Supabase. */
export class SupabaseAdventureWishRepository implements AdventureWishRepository {
  private readonly client: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.client = createServiceClient(url, serviceRoleKey);
  }

  async findByUserId(userId: string): Promise<AdventureWish[]> {
    const { data, error } = await this.client.from("adventure_wishes").select("user_id, activity_key, created_at").eq("user_id", userId).order("created_at").limit(100);
    if (error) throw new Error(`No se pudieron leer las actividades guardadas: ${error.message}`);
    return (data as AdventureWishRow[]).map((row) => ({ userId: row.user_id, activityKey: row.activity_key, createdAt: new Date(row.created_at) }));
  }

  async add(wish: AdventureWish): Promise<void> {
    const { error } = await this.client
      .from("adventure_wishes")
      .upsert({ user_id: wish.userId, activity_key: wish.activityKey, created_at: wish.createdAt.toISOString() }, { onConflict: "user_id,activity_key", ignoreDuplicates: true });
    if (error) throw new Error(`No se pudo guardar la actividad: ${error.message}`);
  }

  async remove(userId: string, activityKey: string): Promise<void> {
    const { error } = await this.client.from("adventure_wishes").delete().eq("user_id", userId).eq("activity_key", activityKey);
    if (error) throw new Error(`No se pudo quitar la actividad: ${error.message}`);
  }

  async deleteByUserId(userId: string): Promise<void> {
    const { error } = await this.client.from("adventure_wishes").delete().eq("user_id", userId);
    if (error) throw new Error(`No se pudieron borrar las actividades guardadas: ${error.message}`);
  }
}
