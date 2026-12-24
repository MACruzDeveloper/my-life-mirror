// Las dos cuentas para probar la app en local sin registrarse (las usa `npm run dev:local`):
// la de prueba, con datos, y una de administración, para el panel. Se crean solo si faltan
// (los E2E con api/ vacían la base local) y solo en el Supabase de Docker.
import { spawnSync } from "node:child_process";

// Solo valen en este ordenador: no son las de producción.
export const LOCAL_PASSWORD = "Faro-Verde-Marea-83";
const DEMO_EMAIL = "demo@example.com";
const ADMIN_EMAIL = "admin@example.com";

export async function ensureLocalAccounts({ SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY }) {
  // Aquí se concede el rol de administración: nunca contra una base que no sea la local.
  if (!["127.0.0.1", "localhost"].includes(new URL(SUPABASE_URL).hostname)) throw new Error("Las cuentas de prueba locales solo se crean en el Supabase local");
  const users = `${SUPABASE_URL}/auth/v1/admin/users`;
  const headers = { apikey: SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`, "Content-Type": "application/json" };

  const response = await fetch(`${users}?per_page=1000`, { headers });
  if (!response.ok) throw new Error(`No se pudieron leer las cuentas locales (${response.status})`);
  const emails = new Set((await response.json()).users.map((user) => user.email));

  if (!emails.has(ADMIN_EMAIL)) {
    const created = await fetch(users, { method: "POST", headers, body: JSON.stringify({ email: ADMIN_EMAIL, password: LOCAL_PASSWORD, email_confirm: true, app_metadata: { rol: "admin" } }) });
    if (!created.ok) throw new Error(`No se pudo crear la cuenta de administración local (${created.status})`);
  }
  if (!emails.has(DEMO_EMAIL)) {
    console.log("Creando la cuenta de prueba local con sus datos…");
    // Con su email y su contraseña de siempre, aunque el entorno traiga otros.
    spawnSync("node", ["scripts/demo-reset.mjs", "--local"], { stdio: ["ignore", "ignore", "inherit"], env: { ...process.env, DEMO_USER_EMAIL: DEMO_EMAIL, DEMO_USER_PASSWORD: LOCAL_PASSWORD } });
  }
  console.log(`\nPara entrar:         ${DEMO_EMAIL} (con datos) o ${ADMIN_EMAIL} (administración)`);
  console.log(`Contraseña:          ${LOCAL_PASSWORD}`);
}
