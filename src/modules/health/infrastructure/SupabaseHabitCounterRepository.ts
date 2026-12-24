import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { HabitCounter, HabitCounterRepository } from "../domain/HabitCounter.js";

interface HabitCounterRow {
  user_id: string;
  habit_key: string;
  started_on: string;
  daily_cost_cents: number | null;
  slips: string[];
  updated_at: string;
}

const COLUMNS = "user_id, habit_key, started_on, daily_cost_cents, slips, updated_at";

function toCounter(row: HabitCounterRow): HabitCounter {
  return { userId: row.user_id, habitKey: row.habit_key, startedOn: row.started_on, ...(row.daily_cost_cents !== null ? { dailyCostCents: row.daily_cost_cents } : {}), slips: row.slips, updatedAt: new Date(row.updated_at) };
}

/** Adaptador real (migración 0057). Sin test propio: solo mapea filas, como el resto de adaptadores Supabase. */
export class SupabaseHabitCounterRepository implements HabitCounterRepository {
  private readonly client: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.client = createServiceClient(url, serviceRoleKey);
  }

  async findByUserId(userId: string): Promise<HabitCounter[]> {
    const { data, error } = await this.client.from("habit_counters").select(COLUMNS).eq("user_id", userId);
    if (error) throw new Error(`No se pudieron leer los contadores: ${error.message}`);
    return (data as HabitCounterRow[]).map(toCounter);
  }

  async find(userId: string, habitKey: string): Promise<HabitCounter | undefined> {
    const { data, error } = await this.client.from("habit_counters").select(COLUMNS).eq("user_id", userId).eq("habit_key", habitKey).maybeSingle();
    if (error) throw new Error(`No se pudo leer el contador: ${error.message}`);
    return data ? toCounter(data as HabitCounterRow) : undefined;
  }

  async save(counter: HabitCounter): Promise<void> {
    const row = { user_id: counter.userId, habit_key: counter.habitKey, started_on: counter.startedOn, daily_cost_cents: counter.dailyCostCents ?? null, slips: counter.slips, updated_at: counter.updatedAt.toISOString() };
    const { error } = await this.client.from("habit_counters").upsert(row, { onConflict: "user_id,habit_key" });
    if (error) throw new Error(`No se pudo guardar el contador: ${error.message}`);
  }

  async delete(userId: string, habitKey: string): Promise<boolean> {
    const { data, error } = await this.client.from("habit_counters").delete().eq("user_id", userId).eq("habit_key", habitKey).select("habit_key");
    if (error) throw new Error(`No se pudo borrar el contador: ${error.message}`);
    return (data ?? []).length > 0;
  }

  async deleteByUserId(userId: string): Promise<void> {
    const { error } = await this.client.from("habit_counters").delete().eq("user_id", userId);
    if (error) throw new Error(`No se pudieron borrar los contadores: ${error.message}`);
  }
}
