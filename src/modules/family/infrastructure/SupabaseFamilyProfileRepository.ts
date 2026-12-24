import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { ChildAge, ChildrenAnswer, FamilyPet, FamilyProfile, FamilyProfileRepository } from "../domain/FamilyProfile.js";

interface FamilyProfileRow {
  user_id: string;
  children: ChildrenAnswer | null;
  child_ages: ChildAge[];
  pets: FamilyPet[];
  updated_at: string;
}

/** Adaptador real (migración 0049). Sin test propio: solo mapea filas, como el resto de adaptadores Supabase. */
export class SupabaseFamilyProfileRepository implements FamilyProfileRepository {
  private readonly client: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.client = createServiceClient(url, serviceRoleKey);
  }

  async findByUserId(userId: string): Promise<FamilyProfile | undefined> {
    const { data, error } = await this.client.from("family_profiles").select("user_id, children, child_ages, pets, updated_at").eq("user_id", userId).maybeSingle();
    if (error) throw new Error(`No se pudo leer la familia: ${error.message}`);
    if (!data) return undefined;
    const row = data as FamilyProfileRow;
    return { userId: row.user_id, ...(row.children ? { children: row.children } : {}), childAges: row.child_ages, pets: row.pets, updatedAt: new Date(row.updated_at) };
  }

  async save(profile: FamilyProfile): Promise<void> {
    const { error } = await this.client
      .from("family_profiles")
      .upsert({ user_id: profile.userId, children: profile.children ?? null, child_ages: profile.childAges, pets: profile.pets, updated_at: profile.updatedAt.toISOString() }, { onConflict: "user_id" });
    if (error) throw new Error(`No se pudo guardar la familia: ${error.message}`);
  }

  async deleteByUserId(userId: string): Promise<void> {
    const { error } = await this.client.from("family_profiles").delete().eq("user_id", userId);
    if (error) throw new Error(`No se pudo borrar la familia: ${error.message}`);
  }
}
