import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { AiCallCost, AiSpendRepository, BalanceCheck } from "../domain/aiSpend.js";

interface CallRow {
  label: string;
  model: string;
  input_tokens: number;
  output_tokens: number;
  cache_read_tokens: number;
  cache_write_tokens: number;
  /** `numeric`: llega como texto. */
  cost_usd: string | number;
  created_at: string;
}

interface CheckRow {
  id: string;
  balance_usd: string | number;
  checked_at: string;
}

/** Un id que no es un uuid no existe (y Postgres respondería con un error, no con "no encontrado"). */
const UUID = /^[0-9a-f-]{36}$/i;
/** Los apuntes que se enseñan: el último manda, los demás son historia. */
const CHECKS_SHOWN = 10;

/** Adaptador real (migración 0064). Sin test propio: solo mapea filas, como el resto de adaptadores Supabase. */
export class SupabaseAiSpendRepository implements AiSpendRepository {
  private readonly client: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.client = createServiceClient(url, serviceRoleKey);
  }

  async record(call: AiCallCost): Promise<void> {
    const { error } = await this.client.from("ai_calls").insert({
      label: call.label,
      model: call.model,
      input_tokens: call.inputTokens,
      output_tokens: call.outputTokens,
      cache_read_tokens: call.cacheReadTokens,
      cache_write_tokens: call.cacheWriteTokens,
      cost_usd: call.costUsd,
      created_at: call.createdAt.toISOString(),
    });
    if (error) throw new Error(`No se pudo guardar el gasto de IA: ${error.message}`);
  }

  async callsSince(from: Date): Promise<AiCallCost[]> {
    const { data, error } = await this.client
      .from("ai_calls")
      .select("label, model, input_tokens, output_tokens, cache_read_tokens, cache_write_tokens, cost_usd, created_at")
      .gte("created_at", from.toISOString());
    if (error) throw new Error(`No se pudo leer el gasto de IA: ${error.message}`);
    return (data as CallRow[]).map((row) => ({
      label: row.label,
      model: row.model,
      inputTokens: row.input_tokens,
      outputTokens: row.output_tokens,
      cacheReadTokens: row.cache_read_tokens,
      cacheWriteTokens: row.cache_write_tokens,
      costUsd: Number(row.cost_usd),
      createdAt: new Date(row.created_at),
    }));
  }

  async listBalanceChecks(): Promise<BalanceCheck[]> {
    const { data, error } = await this.client.from("ai_balance_checks").select("id, balance_usd, checked_at").order("checked_at", { ascending: false }).limit(CHECKS_SHOWN);
    if (error) throw new Error(`No se pudieron leer los saldos apuntados: ${error.message}`);
    return (data as CheckRow[]).map((row) => ({ id: row.id, balanceUsd: Number(row.balance_usd), checkedAt: new Date(row.checked_at) }));
  }

  async addBalanceCheck(check: BalanceCheck): Promise<void> {
    const { error } = await this.client.from("ai_balance_checks").insert({ id: check.id, balance_usd: check.balanceUsd, checked_at: check.checkedAt.toISOString() });
    if (error) throw new Error(`No se pudo apuntar el saldo: ${error.message}`);
  }

  async deleteBalanceCheck(id: string): Promise<boolean> {
    if (!UUID.test(id)) return false;
    const { data, error } = await this.client.from("ai_balance_checks").delete().eq("id", id).select("id");
    if (error) throw new Error(`No se pudo borrar el saldo apuntado: ${error.message}`);
    return (data ?? []).length > 0;
  }
}
