// `npm run encrypt:existing` (SEC-06): cifra los datos íntimos que se guardaron antes del cifrado. Se ejecuta
// una vez tras aplicar la migración 0066; se puede repetir (lo ya cifrado no se toca).
//
//   npm run encrypt:existing -- --local   contra el Supabase local en Docker
//   npm run encrypt:existing -- --yes     contra la base REAL del .env (producción); pide el --yes a propósito
//
// Usa DATA_ENCRYPTION_KEY: la misma que tiene Vercel. Con otra, la app no podría leer lo cifrado.
import { createServer, createServerModuleRunner } from "vite";
import { ensureLocalSupabase } from "./local-supabase.mjs";

const args = process.argv.slice(2);
const local = args.includes("--local");
const confirmed = args.includes("--yes");

if (local) {
  const { studioUrl: _studio, mailUrl: _mail, ...env } = ensureLocalSupabase({ appUrl: "http://localhost:5175" });
  Object.assign(process.env, env);
} else {
  try {
    process.loadEnvFile(".env");
  } catch {
    console.error("No se pudo leer .env (hace falta para la base real). Para la base local: npm run encrypt:existing -- --local");
    process.exit(1);
  }
}

const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: serviceRoleKey, DATA_ENCRYPTION_KEY: key } = process.env;
if (!url || !serviceRoleKey || !key) {
  console.error("Faltan SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY o DATA_ENCRYPTION_KEY (ver .env.example).");
  process.exit(1);
}
console.log(`\nBase de datos: ${new URL(url).host}${local ? " (local)" : " (REAL)"}`);
if (!local && !confirmed) {
  console.error("Es la base real: haz antes una copia (npm run backup:db) y repite el comando con `-- --yes`.");
  process.exit(1);
}

// El código de la app es TypeScript con imports `#shared/…`: se carga con Vite, como en `demo:reset`.
const server = await createServer({
  configFile: false,
  appType: "custom",
  logLevel: "error",
  cacheDir: "node_modules/.vite-encrypt",
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false, ws: false },
});
try {
  const runner = createServerModuleRunner(server.environments.ssr, { hmr: false });
  const { createServiceClient } = await runner.import("/src/shared/infrastructure/supabaseServiceClient.ts");
  const { createFieldCipher } = await runner.import("/src/shared/infrastructure/crypto/fieldCipher.ts");
  const { encryptExisting } = await runner.import("/src/shared/infrastructure/crypto/encryptExisting.ts");
  const changed = await encryptExisting(createServiceClient(url, serviceRoleKey), createFieldCipher(key));
  await runner.close();
  for (const [table, rows] of Object.entries(changed)) if (rows > 0) console.log(`  ${table}: ${rows} filas cifradas`);
  console.log(Object.values(changed).some((rows) => rows > 0) ? "Hecho.\n" : "No quedaba nada en claro.\n");
} catch (error) {
  console.error(`\nNo se pudo completar: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
} finally {
  await server.close();
}
