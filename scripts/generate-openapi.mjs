// `npm run docs:api`: genera docs/api/openapi.json (OpenAPI 3.1) desde las descripciones que
// llevan las plantillas de los controladores de api/ (los mismos esquemas zod que validan cada
// uno). El archivo no se sube a Git: se genera cuando se quiera leer. Plan: docs/plans/openapi-swagger.md.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createServer, createServerModuleRunner } from "vite";

const { version } = JSON.parse(readFileSync("package.json", "utf8"));

// El código de la app es TypeScript con imports `#shared/…`: se carga con Vite, como en demo-reset.
// Importar los controladores no crea el contenedor (es perezoso): no hace falta `.env`.
const server = await createServer({
  configFile: false,
  appType: "custom",
  logLevel: "error",
  cacheDir: "node_modules/.vite-openapi",
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false, ws: false },
});
try {
  const runner = createServerModuleRunner(server.environments.ssr, { hmr: false });
  const files = readdirSync("api", { recursive: true })
    .map(String)
    .filter((file) => file.endsWith(".ts"))
    .sort();
  const modules = [];
  for (const file of files) modules.push({ file, handler: (await runner.import(`/api/${file}`)).default });
  const { buildOpenApiDocument } = await runner.import("/src/shared/infrastructure/http/openapi/buildOpenApiDocument.ts");
  const document = buildOpenApiDocument({ modules, version });
  await runner.close();
  mkdirSync("docs/api", { recursive: true });
  writeFileSync("docs/api/openapi.json", `${JSON.stringify(document, null, 2)}\n`);
  const operations = Object.values(document.paths).reduce((total, path) => total + Object.keys(path).length, 0);
  console.log(`docs/api/openapi.json: ${Object.keys(document.paths).length} rutas, ${operations} operaciones.`);
} catch (error) {
  console.error(`No se pudo generar: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
} finally {
  await server.close();
}
