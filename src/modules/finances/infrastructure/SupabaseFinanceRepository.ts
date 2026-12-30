import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { FieldCipher } from "#shared/infrastructure/crypto/fieldCipher.js";
import type { FinanceEntry, FinanceKind, FinancePeriod, FinanceRepository } from "../domain/FinanceEntry.js";

interface FinanceRow {
  id: string;
  user_id: string;
  kind: FinanceKind;
  /** El nombre y las cantidades, cifrados (SEC-06). */
  name: string;
  amount_cents: string;
  period: FinancePeriod | null;
  monthly_payment_cents: string | null;
  saved_cents: string | null;
  due_on: string | null;
  created_at: string;
}

/** Adaptador real (migración 0039). Sin test propio: solo mapea filas, como el resto de adaptadores Supabase. */
export class SupabaseFinanceRepository implements FinanceRepository {
  private readonly client: SupabaseClient;

  /** SEC-06: lo íntimo se guarda cifrado. */
  private readonly cipher: FieldCipher;

  constructor(url: string, serviceRoleKey: string, cipher: FieldCipher) {
    this.client = createServiceClient(url, serviceRoleKey);
    this.cipher = cipher;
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
      name: this.cipher.decrypt(row.name),
      amountCents: this.cipher.decryptJson<number>(row.amount_cents),
      ...(row.period !== null ? { period: row.period } : {}),
      ...(row.monthly_payment_cents !== null ? { monthlyPaymentCents: this.cipher.decryptJson<number>(row.monthly_payment_cents) } : {}),
      ...(row.saved_cents !== null ? { savedCents: this.cipher.decryptJson<number>(row.saved_cents) } : {}),
      ...(row.due_on !== null ? { dueOn: row.due_on } : {}),
      createdAt: new Date(row.created_at),
    }));
  }

  async save(entry: FinanceEntry): Promise<void> {
    const { error } = await this.client.from("finance_entries").upsert({
      id: entry.id,
      user_id: entry.userId,
      kind: entry.kind,
      name: this.cipher.encrypt(entry.name),
      amount_cents: this.cipher.encryptJson(entry.amountCents),
      period: entry.period ?? null,
      monthly_payment_cents: entry.monthlyPaymentCents !== undefined ? this.cipher.encryptJson(entry.monthlyPaymentCents) : null,
      saved_cents: entry.savedCents !== undefined ? this.cipher.encryptJson(entry.savedCents) : null,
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
