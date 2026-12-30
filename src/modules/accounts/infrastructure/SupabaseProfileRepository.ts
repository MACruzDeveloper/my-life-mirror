import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { FieldCipher } from "#shared/infrastructure/crypto/fieldCipher.js";
import type { Gender, Profile } from "../domain/Profile.js";
import type { ProfileRepository } from "../domain/ProfileRepository.js";

/** Nombre, fecha de nacimiento, género, profesión y aficiones, cifrados (SEC-06). */
interface ProfileRow {
  user_id: string;
  name: string;
  birth_date: string | null;
  gender: string | null;
  time_zone: string | null;
  avatar_key: string | null;
  occupation: string | null;
  hobbies: string | null;
  ai_ideas_enabled: boolean | null;
  ai_ideas_enabled_at: string | null;
  ai_suggestions_enabled: boolean | null;
  ai_suggestions_enabled_at: string | null;
}

function profileFromRow(row: ProfileRow, cipher: FieldCipher): Profile {
  const hobbies = row.hobbies ? cipher.decryptJson<string[]>(row.hobbies) : [];
  return {
    userId: row.user_id,
    name: cipher.decrypt(row.name),
    ...(row.birth_date ? { birthDate: cipher.decrypt(row.birth_date) } : {}),
    ...(row.gender ? { gender: cipher.decrypt(row.gender) as Gender } : {}),
    ...(row.time_zone ? { timeZone: row.time_zone } : {}),
    ...(row.avatar_key ? { avatarKey: row.avatar_key } : {}),
    ...(row.occupation ? { occupation: cipher.decrypt(row.occupation) } : {}),
    ...(hobbies.length > 0 ? { hobbies } : {}),
    aiIdeasEnabled: row.ai_ideas_enabled === true,
    ...(row.ai_ideas_enabled_at ? { aiIdeasEnabledAt: new Date(row.ai_ideas_enabled_at).toISOString() } : {}),
    aiSuggestionsEnabled: row.ai_suggestions_enabled === true,
    ...(row.ai_suggestions_enabled_at ? { aiSuggestionsEnabledAt: new Date(row.ai_suggestions_enabled_at).toISOString() } : {}),
  };
}

/**
 * Adaptador real — usa la service role key (solo en `api/`, nunca en el
 * navegador), igual disciplina que SupabaseAuthProvider. Ver
 * supabase/migrations/0001_profiles.sql para el esquema. Sin test propio:
 * sin lógica más allá de mapear filas ↔ Profile (mismo criterio que
 * SupabaseAuthProvider — el SDK es lo único que hay que confiar aquí).
 */
export class SupabaseProfileRepository implements ProfileRepository {
  private readonly client: SupabaseClient;

  /** SEC-06: lo íntimo se guarda cifrado. */
  private readonly cipher: FieldCipher;

  constructor(url: string, serviceRoleKey: string, cipher: FieldCipher) {
    this.client = createServiceClient(url, serviceRoleKey);
    this.cipher = cipher;
  }

  async save(profile: Profile): Promise<void> {
    const { error } = await this.client.from("profiles").upsert({
      user_id: profile.userId,
      name: this.cipher.encrypt(profile.name),
      birth_date: profile.birthDate ? this.cipher.encrypt(profile.birthDate) : null,
      gender: profile.gender ? this.cipher.encrypt(profile.gender) : null,
      time_zone: profile.timeZone ?? null,
      avatar_key: profile.avatarKey ?? null,
      occupation: profile.occupation ? this.cipher.encrypt(profile.occupation) : null,
      hobbies: this.cipher.encryptJson(profile.hobbies ?? []),
      ai_ideas_enabled: profile.aiIdeasEnabled === true,
      ai_ideas_enabled_at: profile.aiIdeasEnabledAt ?? null,
      ai_suggestions_enabled: profile.aiSuggestionsEnabled === true,
      ai_suggestions_enabled_at: profile.aiSuggestionsEnabledAt ?? null,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      throw new Error(`No se pudo guardar el perfil: ${error.message}`);
    }
  }

  async findByUserId(userId: string): Promise<Profile | undefined> {
    const { data, error } = await this.client
      .from("profiles")
      .select("user_id, name, birth_date, gender, time_zone, avatar_key, occupation, hobbies, ai_ideas_enabled, ai_ideas_enabled_at, ai_suggestions_enabled, ai_suggestions_enabled_at")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      throw new Error(`No se pudo leer el perfil: ${error.message}`);
    }
    if (!data) return undefined;
    return profileFromRow(data as ProfileRow, this.cipher);
  }

  async deleteByUserId(userId: string): Promise<void> {
    const { error } = await this.client.from("profiles").delete().eq("user_id", userId);
    if (error) {
      throw new Error(`No se pudo borrar el perfil: ${error.message}`);
    }
  }
}
