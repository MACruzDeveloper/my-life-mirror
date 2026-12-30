import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { FieldCipher } from "#shared/infrastructure/crypto/fieldCipher.js";
import type { RitualStep, SleepRitual, SleepRitualRepository } from "../domain/SleepRitual.js";

interface SleepRitualRow {
  user_id: string;
  /** Cifrados (SEC-06). */
  steps: string;
  updated_at: string;
}

/** Adaptador real (migración 0056). Sin test propio: solo mapea filas, como el resto de adaptadores Supabase. */
export class SupabaseSleepRitualRepository implements SleepRitualRepository {
  private readonly client: SupabaseClient;

  /** SEC-06: lo íntimo se guarda cifrado. */
  private readonly cipher: FieldCipher;

  constructor(url: string, serviceRoleKey: string, cipher: FieldCipher) {
    this.client = createServiceClient(url, serviceRoleKey);
    this.cipher = cipher;
  }

  async findByUserId(userId: string): Promise<SleepRitual | undefined> {
    const { data, error } = await this.client.from("sleep_rituals").select("user_id, steps, updated_at").eq("user_id", userId).maybeSingle();
    if (error) throw new Error(`No se pudo leer el ritual para dormir: ${error.message}`);
    if (!data) return undefined;
    const row = data as SleepRitualRow;
    return { userId: row.user_id, steps: this.cipher.decryptJson<RitualStep[]>(row.steps), updatedAt: new Date(row.updated_at) };
  }

  async save(ritual: SleepRitual): Promise<void> {
    const { error } = await this.client
      .from("sleep_rituals")
      .upsert({ user_id: ritual.userId, steps: this.cipher.encryptJson(ritual.steps), updated_at: ritual.updatedAt.toISOString() }, { onConflict: "user_id" });
    if (error) throw new Error(`No se pudo guardar el ritual para dormir: ${error.message}`);
  }

  async deleteByUserId(userId: string): Promise<void> {
    const { error } = await this.client.from("sleep_rituals").delete().eq("user_id", userId);
    if (error) throw new Error(`No se pudo borrar el ritual para dormir: ${error.message}`);
  }
}
