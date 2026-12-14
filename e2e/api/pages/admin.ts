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
