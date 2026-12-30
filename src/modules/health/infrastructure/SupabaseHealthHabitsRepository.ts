import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { FieldCipher } from "#shared/infrastructure/crypto/fieldCipher.js";
import type { HealthHabits, HealthHabitsRepository } from "../domain/HealthHabits.js";

interface HealthHabitsRow {
  user_id: string;
  /** Las dos listas, cifradas (SEC-06). */
  doing: string;
  changing: string;
  updated_at: string;
}

/** Adaptador real (migración 0056). Sin test propio: solo mapea filas, como el resto de adaptadores Supabase. */
export class SupabaseHealthHabitsRepository implements HealthHabitsRepository {
  private readonly client: SupabaseClient;

  /** SEC-06: lo íntimo se guarda cifrado. */
  private readonly cipher: FieldCipher;

  constructor(url: string, serviceRoleKey: string, cipher: FieldCipher) {
    this.client = createServiceClient(url, serviceRoleKey);
    this.cipher = cipher;
  }

  async findByUserId(userId: string): Promise<HealthHabits | undefined> {
    const { data, error } = await this.client.from("health_habits").select("user_id, doing, changing, updated_at").eq("user_id", userId).maybeSingle();
    if (error) throw new Error(`No se pudieron leer los hábitos: ${error.message}`);
    if (!data) return undefined;
    const row = data as HealthHabitsRow;
    return { userId: row.user_id, doing: this.cipher.decryptJson<string[]>(row.doing), changing: this.cipher.decryptJson<string[]>(row.changing), updatedAt: new Date(row.updated_at) };
  }

  async save(habits: HealthHabits): Promise<void> {
    const { error } = await this.client.from("health_habits").upsert({ user_id: habits.userId, doing: this.cipher.encryptJson(habits.doing), changing: this.cipher.encryptJson(habits.changing), updated_at: habits.updatedAt.toISOString() }, { onConflict: "user_id" });
    if (error) throw new Error(`No se pudieron guardar los hábitos: ${error.message}`);
  }

  async deleteByUserId(userId: string): Promise<void> {
    const { error } = await this.client.from("health_habits").delete().eq("user_id", userId);
    if (error) throw new Error(`No se pudieron borrar los hábitos: ${error.message}`);
  }
}
