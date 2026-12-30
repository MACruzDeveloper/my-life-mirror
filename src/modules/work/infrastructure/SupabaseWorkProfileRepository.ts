import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { FieldCipher } from "#shared/infrastructure/crypto/fieldCipher.js";
import type { FuturePlan, Horizon, WorkProfile, WorkProfileRepository, WorkStatus } from "../domain/WorkProfile.js";

interface WorkProfileRow {
  user_id: string;
  status: WorkStatus | null;
  /** Cifrado entero (SEC-06, migración 0067): lleva una nota libre por horizonte. Antes de cifrarlo, JSON en claro. */
  future: string;
  /** Cifrado (SEC-06). */
  dream_job: string | null;
  updated_at: string;
}

/** Adaptador real (migración 0059). Sin test propio: solo mapea filas, como el resto de adaptadores Supabase. */
export class SupabaseWorkProfileRepository implements WorkProfileRepository {
  private readonly client: SupabaseClient;

  /** SEC-06: lo íntimo se guarda cifrado. */
  private readonly cipher: FieldCipher;

  constructor(url: string, serviceRoleKey: string, cipher: FieldCipher) {
    this.client = createServiceClient(url, serviceRoleKey);
    this.cipher = cipher;
  }

  async findByUserId(userId: string): Promise<WorkProfile | undefined> {
    const { data, error } = await this.client.from("work_profiles").select("user_id, status, future, dream_job, updated_at").eq("user_id", userId).maybeSingle();
    if (error) throw new Error(`No se pudo leer el perfil de trabajo: ${error.message}`);
    if (!data) return undefined;
    const row = data as WorkProfileRow;
    return {
      userId: row.user_id,
      ...(row.status ? { status: row.status } : {}),
      future: this.cipher.decryptJson<Partial<Record<Horizon, FuturePlan>>>(row.future),
      ...(row.dream_job ? { dreamJob: this.cipher.decrypt(row.dream_job) } : {}),
      updatedAt: new Date(row.updated_at),
    };
  }

  async save(profile: WorkProfile): Promise<void> {
    const row = {
      user_id: profile.userId,
      status: profile.status ?? null,
      future: this.cipher.encryptJson(profile.future),
      dream_job: profile.dreamJob ? this.cipher.encrypt(profile.dreamJob) : null,
      updated_at: profile.updatedAt.toISOString(),
    };
    const { error } = await this.client.from("work_profiles").upsert(row, { onConflict: "user_id" });
    if (error) throw new Error(`No se pudo guardar el perfil de trabajo: ${error.message}`);
  }

  async deleteByUserId(userId: string): Promise<void> {
    const { error } = await this.client.from("work_profiles").delete().eq("user_id", userId);
    if (error) throw new Error(`No se pudo borrar el perfil de trabajo: ${error.message}`);
  }
}
