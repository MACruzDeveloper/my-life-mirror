import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { FieldCipher } from "#shared/infrastructure/crypto/fieldCipher.js";
import type { RelationshipProfile, RelationshipProfileRepository, RelationshipStatus } from "../domain/RelationshipProfile.js";

interface RelationshipProfileRow {
  user_id: string;
  /** Cifrados (SEC-06). */
  status: string;
  since_year: string | null;
  updated_at: string;
}

/** Adaptador real (migración 0046). Sin test propio: solo mapea filas, como el resto de adaptadores Supabase. */
export class SupabaseRelationshipProfileRepository implements RelationshipProfileRepository {
  private readonly client: SupabaseClient;

  /** SEC-06: lo íntimo se guarda cifrado. */
  private readonly cipher: FieldCipher;

  constructor(url: string, serviceRoleKey: string, cipher: FieldCipher) {
    this.client = createServiceClient(url, serviceRoleKey);
    this.cipher = cipher;
  }

  async findByUserId(userId: string): Promise<RelationshipProfile | undefined> {
    const { data, error } = await this.client.from("relationship_profiles").select("user_id, status, since_year, updated_at").eq("user_id", userId).maybeSingle();
    if (error) throw new Error(`No se pudo leer la situación: ${error.message}`);
    if (!data) return undefined;
    const row = data as RelationshipProfileRow;
    return {
      userId: row.user_id,
      status: this.cipher.decrypt(row.status) as RelationshipStatus,
      ...(row.since_year !== null ? { sinceYear: this.cipher.decryptJson<number>(row.since_year) } : {}),
      updatedAt: new Date(row.updated_at),
    };
  }

  async save(profile: RelationshipProfile): Promise<void> {
    const { error } = await this.client
      .from("relationship_profiles")
      .upsert(
        {
          user_id: profile.userId,
          status: this.cipher.encrypt(profile.status),
          since_year: profile.sinceYear !== undefined ? this.cipher.encryptJson(profile.sinceYear) : null,
          updated_at: profile.updatedAt.toISOString(),
        },
        { onConflict: "user_id" },
      );
    if (error) throw new Error(`No se pudo guardar la situación: ${error.message}`);
  }

  async deleteByUserId(userId: string): Promise<void> {
    const { error } = await this.client.from("relationship_profiles").delete().eq("user_id", userId);
    if (error) throw new Error(`No se pudo borrar la situación: ${error.message}`);
  }
}
