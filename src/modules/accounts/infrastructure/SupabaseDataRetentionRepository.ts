import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import { type ExpiringData, type RetentionMonths, type RetentionSettings, isRetentionMonths } from "../domain/DataRetention.js";
import type { DataRetentionRepository } from "../domain/DataRetentionRepository.js";

interface ExpiringRow {
  notes: number;
  experiences: number;
  decisions: number;
  cutoff: string;
  first_on: string | null;
}

/**
 * Adaptador real — SEC-07, sobre `profiles` (migración 0068). Lo que va a caducar lo cuenta la
 * base (`public.expiring_data`) con la misma regla que el borrado diario (`public.expire_data`).
 */
export class SupabaseDataRetentionRepository implements DataRetentionRepository {
  private readonly client: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.client = createServiceClient(url, serviceRoleKey);
  }

  async getSettings(userId: string): Promise<RetentionSettings | undefined> {
    const { data, error } = await this.client.from("profiles").select("retention_months, retention_grace_until").eq("user_id", userId).maybeSingle();
    if (error) throw new Error(`No se pudo leer el plazo de caducidad: ${error.message}`);
    if (!data) return undefined;
    const months = data.retention_months as number | null;
    const graceUntil = data.retention_grace_until as string | null;
    return { months: months !== null && isRetentionMonths(months) ? months : null, ...(graceUntil ? { graceUntil: new Date(graceUntil) } : {}) };
  }

  async setMonths(userId: string, months: RetentionMonths | null): Promise<boolean> {
    const { data, error } = await this.client.from("profiles").update({ retention_months: months }).eq("user_id", userId).select("user_id");
    if (error) throw new Error(`No se pudo guardar el plazo de caducidad: ${error.message}`);
    return data.length > 0;
  }

  async previewExpiring(userId: string, at: Date): Promise<ExpiringData | undefined> {
    const { data, error } = await this.client.rpc("expiring_data", { p_user: userId, p_at: at.toISOString() });
    if (error) throw new Error(`No se pudo calcular lo que va a caducar: ${error.message}`);
    const row = (data as ExpiringRow[])[0];
    if (!row?.first_on) return undefined;
    return { notes: row.notes, experiences: row.experiences, decisions: row.decisions, before: new Date(row.cutoff), firstOn: new Date(row.first_on) };
  }

  async recordActivity(userId: string, now: Date, notBefore: Date): Promise<void> {
    const { error } = await this.client.from("profiles").update({ last_active_at: now.toISOString() }).eq("user_id", userId).lt("last_active_at", notBefore.toISOString());
    if (error) throw new Error(`No se pudo apuntar la actividad: ${error.message}`);
  }

  async lastActivity(): Promise<ReadonlyMap<string, Date>> {
    const { data, error } = await this.client.from("profiles").select("user_id, last_active_at");
    if (error) throw new Error(`No se pudo leer la última actividad: ${error.message}`);
    return new Map((data as { user_id: string; last_active_at: string }[]).map((row) => [row.user_id, new Date(row.last_active_at)]));
  }

  async countInactive(before: Date): Promise<number> {
    const { count, error } = await this.client.from("profiles").select("user_id", { count: "exact", head: true }).lt("last_active_at", before.toISOString());
    if (error) throw new Error(`No se pudieron contar las cuentas inactivas: ${error.message}`);
    return count ?? 0;
  }
}
