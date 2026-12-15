import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { FinanceEntry, FinanceKind, FinancePeriod, FinanceRepository } from "../domain/FinanceEntry.js";

interface FinanceRow {
  id: string;
  user_id: string;
  kind: FinanceKind;
  name: string;
  amount_cents: number;
  period: FinancePeriod | null;
  monthly_payment_cents: number | null;
  saved_cents: number | null;
  due_on: string | null;
  created_at: string;
}

/** Adaptador real (migración 0039). Sin test propio: solo mapea filas, como el resto de adaptadores Supabase. */
export class SupabaseFinanceRepository implements FinanceRepository {
  private readonly client: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.client = createServiceClient(url, serviceRoleKey);
  }

  async findByUserId(userId: string): Promise<FinanceEntry[]> {
    const { data, error } = await this.client
      .from("finance_entries")
      .select("id, user_id, kind, name, amount_cents, period, monthly_payment_cents, saved_cents, due_on, created_at")
      .eq("user_id", userId)
      .order("created_at");
    if (error) throw new Error(`No se pudieron leer las finanzas: ${error.message}`);
    return (data as FinanceRow[]).map((row) => ({
      id: row.id,
      userId: row.user_id,
      kind: row.kind,
      name: row.name,
      // bigint llega como número mientras quepa (el máximo está muy por debajo).
      amountCents: Number(row.amount_cents),
      ...(row.period !== null ? { period: row.period } : {}),
      ...(row.monthly_payment_cents !== null ? { monthlyPaymentCents: Number(row.monthly_payment_cents) } : {}),
      ...(row.saved_cents !== null ? { savedCents: Number(row.saved_cents) } : {}),
      ...(row.due_on !== null ? { dueOn: row.due_on } : {}),
      createdAt: new Date(row.created_at),
    }));
  }

  async save(entry: FinanceEntry): Promise<void> {
    const { error } = await this.client.from("finance_entries").upsert({
      id: entry.id,
      user_id: entry.userId,
      kind: entry.kind,
      name: entry.name,
      amount_cents: entry.amountCents,
      period: entry.period ?? null,
      monthly_payment_cents: entry.monthlyPaymentCents ?? null,
      saved_cents: entry.savedCents ?? null,
      due_on: entry.dueOn ?? null,
      created_at: entry.createdAt.toISOString(),
    });
    if (error) throw new Error(`No se pudo guardar la fila de finanzas: ${error.message}`);
  }

  async delete(userId: string, entryId: string): Promise<boolean> {
    const { data, error } = await this.client.from("finance_entries").delete().eq("user_id", userId).eq("id", entryId).select("id");
    if (error) throw new Error(`No se pudo borrar la fila de finanzas: ${error.message}`);
    return (data ?? []).length > 0;
  }

  async deleteByUserId(userId: string): Promise<void> {
    const { error } = await this.client.from("finance_entries").delete().eq("user_id", userId);
    if (error) throw new Error(`No se pudieron borrar las finanzas: ${error.message}`);
  }
}
