import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { FieldCipher } from "#shared/infrastructure/crypto/fieldCipher.js";
import { type ImportantDate, type ImportantDateKind, type ImportantDateRepository, MAX_IMPORTANT_DATES } from "../domain/ImportantDate.js";

interface ImportantDateRow {
  id: string;
  user_id: string;
  /** Cifrado (SEC-06): a menudo, el nombre de otra persona. */
  title: string;
  kind: ImportantDateKind;
  month: number;
  day: number;
  created_at: string;
}

const COLUMNS = "id, user_id, title, kind, month, day, created_at";

function toDomain(row: ImportantDateRow, cipher: FieldCipher): ImportantDate {
  return { id: row.id, userId: row.user_id, title: cipher.decrypt(row.title), kind: row.kind, month: row.month, day: row.day, createdAt: new Date(row.created_at) };
}

/** Adaptador real (migración 0050). Sin test propio: solo mapea filas, como el resto de adaptadores Supabase. */
export class SupabaseImportantDateRepository implements ImportantDateRepository {
  private readonly client: SupabaseClient;

  /** SEC-06: lo íntimo se guarda cifrado. */
  private readonly cipher: FieldCipher;

  constructor(url: string, serviceRoleKey: string, cipher: FieldCipher) {
    this.client = createServiceClient(url, serviceRoleKey);
    this.cipher = cipher;
  }

  async findByUserId(userId: string): Promise<ImportantDate[]> {
    const { data, error } = await this.client.from("important_dates").select(COLUMNS).eq("user_id", userId).limit(MAX_IMPORTANT_DATES);
    if (error) throw new Error(`No se pudieron leer las fechas: ${error.message}`);
    return (data as ImportantDateRow[]).map((row) => toDomain(row, this.cipher));
  }

  async save(date: ImportantDate): Promise<void> {
    const { error } = await this.client.from("important_dates").upsert({ id: date.id, user_id: date.userId, title: this.cipher.encrypt(date.title), kind: date.kind, month: date.month, day: date.day, created_at: date.createdAt.toISOString() });
    if (error) throw new Error(`No se pudo guardar la fecha: ${error.message}`);
  }

  async delete(userId: string, id: string): Promise<boolean> {
    const { data, error } = await this.client.from("important_dates").delete().eq("user_id", userId).eq("id", id).select("id");
    if (error) throw new Error(`No se pudo borrar la fecha: ${error.message}`);
    return (data ?? []).length > 0;
  }

  async deleteByUserId(userId: string): Promise<void> {
    const { error } = await this.client.from("important_dates").delete().eq("user_id", userId);
    if (error) throw new Error(`No se pudieron borrar las fechas: ${error.message}`);
  }
}
