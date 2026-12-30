import { expect } from "@playwright/test";
import { newUser } from "./users";

/**
 * Una cuenta de administración en el Supabase local: el rol solo se concede con la clave de servicio,
 * nunca desde la app (RNF-13). Estas variables las pone `npm run test:e2e:api`, y solo apuntan a la base local.
 */
export async function createAdmin() {
  const user = newUser();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const response = await fetch(`${process.env.SUPABASE_URL}/auth/v1/admin/users`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ email: user.email, password: user.password, email_confirm: true, app_metadata: { rol: "admin" } }),
  });
  expect(response.ok).toBe(true);
  return user;
}

/**
 * SEC-06: las filas de una persona tal cual están en la base, sin pasar por la app (para comprobar que lo
 * íntimo está cifrado). Con la clave de servicio, solo contra el Supabase local.
 */
export async function rawRows(email: string, table: string, userColumn = "user_id"): Promise<Record<string, unknown>[]> {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const headers = { apikey: key, Authorization: `Bearer ${key}` };
  const { users } = (await (await fetch(`${process.env.SUPABASE_URL}/auth/v1/admin/users?per_page=1000`, { headers })).json()) as { users: { id: string; email: string }[] };
  const userId = users.find((user) => user.email === email.toLowerCase())?.id;
  expect(userId).toBeTruthy();
  const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/${table}?${userColumn}=eq.${userId}`, { headers });
  expect(response.ok).toBe(true);
  return (await response.json()) as Record<string, unknown>[];
}
