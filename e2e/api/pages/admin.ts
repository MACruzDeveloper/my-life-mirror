import { expect } from "@playwright/test";
import { newUser } from "./users";

/**
 * Una cuenta de administración en el Supabase local: el rol solo se concede con la clave de servicio,
 * nunca desde la app (RNF-13). Estas variables las pone `npm run test:e2e:api`, y solo apuntan a la base local.
 */
export async function createAdmin() {
  const user = newUser();
  const response = await fetch(`${process.env.SUPABASE_URL}/auth/v1/admin/users`, {
    method: "POST",
    headers: serviceHeaders(),
    body: JSON.stringify({ email: user.email, password: user.password, email_confirm: true, app_metadata: { rol: "admin" } }),
  });
  expect(response.ok).toBe(true);
  return user;
}

/** La clave de servicio del Supabase local: solo la ponen `npm run test:e2e:api` y sus tests, nunca la app. */
function serviceHeaders(): Record<string, string> {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
}

/** El id de una cuenta por su email (con la clave de servicio, solo contra el Supabase local). */
export async function userIdOf(email: string): Promise<string> {
  const { users } = (await (await fetch(`${process.env.SUPABASE_URL}/auth/v1/admin/users?per_page=1000`, { headers: serviceHeaders() })).json()) as { users: { id: string; email: string }[] };
  const userId = users.find((user) => user.email === email.toLowerCase())?.id;
  expect(userId).toBeTruthy();
  return userId!;
}

/**
 * SEC-06: las filas de una persona tal cual están en la base, sin pasar por la app (para comprobar que lo
 * íntimo está cifrado). Con la clave de servicio, solo contra el Supabase local.
 */
export async function rawRows(email: string, table: string, userColumn = "user_id"): Promise<Record<string, unknown>[]> {
  const userId = await userIdOf(email);
  const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/${table}?${userColumn}=eq.${userId}`, { headers: serviceHeaders() });
  expect(response.ok).toBe(true);
  return (await response.json()) as Record<string, unknown>[];
}

/** SEC-07: escribe en la base sin pasar por la app (datos con fechas antiguas). `filter`, como en PostgREST (`user_id=eq.…`). */
export async function rawWrite(table: string, method: "POST" | "PATCH", body: unknown, filter = ""): Promise<void> {
  const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/${table}${filter ? `?${filter}` : ""}`, { method, headers: serviceHeaders(), body: JSON.stringify(body) });
  expect(response.ok, await response.clone().text()).toBe(true);
}

/** SEC-07: llama a una función SQL que solo puede usar el servidor (p. ej. el borrado diario, con una fecha adelantada). */
export async function rawRpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/rpc/${name}`, { method: "POST", headers: serviceHeaders(), body: JSON.stringify(args) });
  expect(response.ok, await response.clone().text()).toBe(true);
  return (await response.json()) as T;
}
