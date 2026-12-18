import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { HobbyMark, HobbyMarkKind, HobbyMarkRepository } from "../domain/HobbyMark.js";

interface HobbyMarkRow {
  user_id: string;
  hobby_key: string;
  mark: HobbyMarkKind;
  created_at: string;
}

/** Adaptador real (migración 0044). Sin test propio: solo mapea filas, como el resto de adaptadores Supabase. */
export class SupabaseHobbyMarkRepository implements HobbyMarkRepository {
  private readonly client: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.client = createServiceClient(url, serviceRoleKey);
  }

  async findByUserId(userId: string): Promise<HobbyMark[]> {
    const { data, error } = await this.client.from("hobby_marks").select("user_id, hobby_key, mark, created_at").eq("user_id", userId).order("created_at").limit(100);
    if (error) throw new Error(`No se pudieron leer las aficiones: ${error.message}`);
    return (data as HobbyMarkRow[]).map((row) => ({ userId: row.user_id, hobbyKey: row.hobby_key, mark: row.mark, createdAt: new Date(row.created_at) }));
  }

  async save(mark: HobbyMark): Promise<void> {
    // Primero intenta cambiar la marca (conserva la fecha); si no había fila, la crea.
    const { data, error } = await this.client.from("hobby_marks").update({ mark: mark.mark }).eq("user_id", mark.userId).eq("hobby_key", mark.hobbyKey).select("hobby_key");
    if (error) throw new Error(`No se pudo guardar la afición: ${error.message}`);
    if (data && data.length > 0) return;
    const { error: insertError } = await this.client
      .from("hobby_marks")
      .upsert({ user_id: mark.userId, hobby_key: mark.hobbyKey, mark: mark.mark, created_at: mark.createdAt.toISOString() }, { onConflict: "user_id,hobby_key" });
    if (insertError) throw new Error(`No se pudo guardar la afición: ${insertError.message}`);
  }

  async remove(userId: string, hobbyKey: string): Promise<void> {
    const { error } = await this.client.from("hobby_marks").delete().eq("user_id", userId).eq("hobby_key", hobbyKey);
    if (error) throw new Error(`No se pudo quitar la afición: ${error.message}`);
  }

  async deleteByUserId(userId: string): Promise<void> {
    const { error } = await this.client.from("hobby_marks").delete().eq("user_id", userId);
    if (error) throw new Error(`No se pudieron borrar las aficiones: ${error.message}`);
  }
}
