import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { FieldCipher } from "#shared/infrastructure/crypto/fieldCipher.js";
import type { HabitCounter, HabitCounterRepository } from "../domain/HabitCounter.js";

/** El hábito, el coste y las recaídas, cifrados (SEC-06): «dejar de fumar» ya dice mucho. */
interface HabitCounterRow {
  id: string;
  user_id: string;
  habit_key: string;
  started_on: string;
  daily_cost_cents: string | null;
  slips: string;
  updated_at: string;
}

const COLUMNS = "id, user_id, habit_key, started_on, daily_cost_cents, slips, updated_at";

/**
 * Adaptador real (migraciones 0057 y 0066). Sin test propio: solo mapea filas, como el resto de adaptadores
 * Supabase. Como el hábito va cifrado, la base no puede buscarlo: se leen los de la persona (unos pocos) y se
 * elige aquí.
 */
export class SupabaseHabitCounterRepository implements HabitCounterRepository {
  private readonly client: SupabaseClient;

  /** SEC-06: lo íntimo se guarda cifrado. */
  private readonly cipher: FieldCipher;

  constructor(url: string, serviceRoleKey: string, cipher: FieldCipher) {
    this.client = createServiceClient(url, serviceRoleKey);
    this.cipher = cipher;
  }

  async findByUserId(userId: string): Promise<HabitCounter[]> {
    return (await this.rows(userId)).map(({ counter }) => counter);
  }

  async find(userId: string, habitKey: string): Promise<HabitCounter | undefined> {
    return (await this.rows(userId)).find(({ counter }) => counter.habitKey === habitKey)?.counter;
  }

  async save(counter: HabitCounter): Promise<void> {
    const existing = (await this.rows(counter.userId)).find((row) => row.counter.habitKey === counter.habitKey);
    const row = {
      ...(existing ? { id: existing.id } : {}),
      user_id: counter.userId,
      habit_key: this.cipher.encrypt(counter.habitKey),
      started_on: counter.startedOn,
      daily_cost_cents: counter.dailyCostCents !== undefined ? this.cipher.encryptJson(counter.dailyCostCents) : null,
      slips: this.cipher.encryptJson(counter.slips),
      updated_at: counter.updatedAt.toISOString(),
    };
    const { error } = await this.client.from("habit_counters").upsert(row);
    if (error) throw new Error(`No se pudo guardar el contador: ${error.message}`);
  }

  async delete(userId: string, habitKey: string): Promise<boolean> {
    const ids = (await this.rows(userId)).filter(({ counter }) => counter.habitKey === habitKey).map(({ id }) => id);
    if (ids.length === 0) return false;
    const { data, error } = await this.client.from("habit_counters").delete().eq("user_id", userId).in("id", ids).select("id");
    if (error) throw new Error(`No se pudo borrar el contador: ${error.message}`);
    return (data ?? []).length > 0;
  }

  async deleteByUserId(userId: string): Promise<void> {
    const { error } = await this.client.from("habit_counters").delete().eq("user_id", userId);
    if (error) throw new Error(`No se pudieron borrar los contadores: ${error.message}`);
  }

  private async rows(userId: string): Promise<{ id: string; counter: HabitCounter }[]> {
    const { data, error } = await this.client.from("habit_counters").select(COLUMNS).eq("user_id", userId);
    if (error) throw new Error(`No se pudieron leer los contadores: ${error.message}`);
    return (data as HabitCounterRow[]).map((row) => ({
      id: row.id,
      counter: {
        userId: row.user_id,
        habitKey: this.cipher.decrypt(row.habit_key),
        startedOn: row.started_on,
        ...(row.daily_cost_cents !== null ? { dailyCostCents: this.cipher.decryptJson<number>(row.daily_cost_cents) } : {}),
        slips: this.cipher.decryptJson<string[]>(row.slips),
        updatedAt: new Date(row.updated_at),
      },
    }));
  }
}
