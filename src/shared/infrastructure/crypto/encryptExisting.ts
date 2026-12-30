import type { SupabaseClient } from "@supabase/supabase-js";
import type { FieldCipher } from "./fieldCipher.js";

/**
 * SEC-06: qué columnas van cifradas, tabla a tabla, y con qué se identifica cada fila. Los repositorios de
 * Supabase cifran estas columnas al guardar; `npm run encrypt:existing` cifra lo que ya había antes de SEC-06
 * (y el E2E comprueba que en la base no queda nada en claro). Si un repositorio cifra una columna nueva, va aquí.
 */
export const ENCRYPTED_COLUMNS = [
  { table: "assessments", key: "id", columns: ["score", "note"] },
  { table: "experiences", key: "id", columns: ["text"] },
  { table: "decisions", key: "id", columns: ["title", "influences", "feeling"] },
  { table: "events", key: "id", columns: ["title"] },
  { table: "important_dates", key: "id", columns: ["title"] },
  { table: "favorites", key: "id", columns: ["name"] },
  { table: "milestones", key: "id", columns: ["title"] },
  { table: "learning_goals", key: "id", columns: ["title"] },
  { table: "finance_entries", key: "id", columns: ["name", "amount_cents", "monthly_payment_cents", "saved_cents"] },
  { table: "work_profiles", key: "user_id", columns: ["dream_job", "future"] },
  { table: "relationship_profiles", key: "user_id", columns: ["status", "since_year"] },
  { table: "health_habits", key: "user_id", columns: ["doing", "changing"] },
  { table: "sleep_rituals", key: "user_id", columns: ["steps"] },
  { table: "habit_counters", key: "id", columns: ["habit_key", "daily_cost_cents", "slips"] },
  { table: "profiles", key: "user_id", columns: ["name", "birth_date", "gender", "occupation", "hobbies"] },
] as const;

type Row = Record<string, string | null>;

/**
 * Lo que hay que cambiar en una fila: cada columna que aún está en claro, cifrada tal cual (los números y las
 * listas los dejó la migración 0066 como JSON, así que se leen igual). Nada si ya estaba todo cifrado o vacío.
 */
export function encryptRow(row: Row, columns: readonly string[], cipher: FieldCipher): Record<string, string> | undefined {
  const changes: Record<string, string> = {};
  for (const column of columns) {
    const value = row[column];
    if (value !== null && value !== undefined && !cipher.isEncrypted(value)) changes[column] = cipher.encrypt(value);
  }
  return Object.keys(changes).length > 0 ? changes : undefined;
}

const PAGE = 500;

/**
 * Recorre cada tabla por páginas y cifra lo que quede en claro. Se puede repetir: lo ya cifrado no se toca.
 * Devuelve cuántas filas ha cambiado en cada tabla.
 */
export async function encryptExisting(client: SupabaseClient, cipher: FieldCipher): Promise<Record<string, number>> {
  const changed: Record<string, number> = {};
  for (const { table, key, columns } of ENCRYPTED_COLUMNS) {
    changed[table] = 0;
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await client
        .from(table)
        .select([key, ...columns].join(", "))
        .order(key)
        .range(from, from + PAGE - 1);
      if (error) throw new Error(`No se pudo leer ${table}: ${error.message}`);
      const rows = (data ?? []) as unknown as Row[];
      for (const row of rows) {
        const changes = encryptRow(row, columns, cipher);
        if (!changes) continue;
        const { error: updateError } = await client.from(table).update(changes).eq(key, row[key]!);
        if (updateError) throw new Error(`No se pudo cifrar una fila de ${table}: ${updateError.message}`);
        changed[table]++;
      }
      if (rows.length < PAGE) break;
    }
  }
  return changed;
}
