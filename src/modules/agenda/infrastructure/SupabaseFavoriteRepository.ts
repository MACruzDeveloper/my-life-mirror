import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { FieldCipher } from "#shared/infrastructure/crypto/fieldCipher.js";
import type { Favorite, FavoriteKind, FavoriteRepository } from "../domain/Favorite.js";

interface FavoriteRow {
  id: string;
  user_id: string;
  kind: FavoriteKind;
  category_key: string;
  /** Cifrado (SEC-06): a menudo, el nombre de otra persona. */
  name: string;
  every_days: Favorite["everyDays"] | null;
  last_met_on: string | null;
  created_at: string;
}

/** Un id que no es un uuid no existe (y Postgres respondería con un error, no con "no encontrado"). */
const UUID = /^[0-9a-f-]{36}$/i;

/** Adaptador real (migraciones 0036 y 0038). Sin test propio: solo mapea filas, como el resto de adaptadores Supabase. */
export class SupabaseFavoriteRepository implements FavoriteRepository {
  private readonly client: SupabaseClient;

  /** SEC-06: lo íntimo se guarda cifrado. */
  private readonly cipher: FieldCipher;

  constructor(url: string, serviceRoleKey: string, cipher: FieldCipher) {
    this.client = createServiceClient(url, serviceRoleKey);
    this.cipher = cipher;
  }

  async findByUserId(userId: string): Promise<Favorite[]> {
    const { data, error } = await this.client.from("favorites").select("id, user_id, kind, category_key, name, every_days, last_met_on, created_at").eq("user_id", userId);
    if (error) throw new Error(`No se pudieron leer los favoritos: ${error.message}`);
    return (data as FavoriteRow[]).map((row) => ({
      id: row.id,
      userId: row.user_id,
      kind: row.kind,
      categoryKey: row.category_key,
      name: this.cipher.decrypt(row.name),
      everyDays: row.every_days ?? undefined,
      lastMetOn: row.last_met_on ?? undefined,
      createdAt: new Date(row.created_at),
    }));
  }

  async save(favorite: Favorite): Promise<void> {
    const { error } = await this.client.from("favorites").upsert({
      id: favorite.id,
      user_id: favorite.userId,
      kind: favorite.kind,
      category_key: favorite.categoryKey,
      name: this.cipher.encrypt(favorite.name),
      every_days: favorite.everyDays ?? null,
      last_met_on: favorite.lastMetOn ?? null,
      created_at: favorite.createdAt.toISOString(),
    });
    if (error) throw new Error(`No se pudo guardar el favorito: ${error.message}`);
  }

  async delete(userId: string, favoriteId: string): Promise<boolean> {
    if (!UUID.test(favoriteId)) return false;
    const { data, error } = await this.client.from("favorites").delete().eq("user_id", userId).eq("id", favoriteId).select("id");
    if (error) throw new Error(`No se pudo borrar el favorito: ${error.message}`);
    return (data ?? []).length > 0;
  }

  async deleteByUserId(userId: string): Promise<void> {
    const { error } = await this.client.from("favorites").delete().eq("user_id", userId);
    if (error) throw new Error(`No se pudieron borrar los favoritos: ${error.message}`);
  }
}
