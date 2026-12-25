// Tras `vite build` (parte de `npm run build`): el HTML de cada página pública con su contenido
// general, para buscadores, vistas previas y asistentes de IA (SEO y GEO). Escribe:
//   dist/index.html            la portada (Vercel la sirve en "/" antes que cualquier reescritura)
//   dist/p/<ruta>.html         el resto de páginas públicas (reescrituras de vercel.json)
//   dist/app.html              el shell sin contenido, para todas las demás rutas de la app
//   dist/llms.txt              un resumen del sitio para los asistentes de IA (GEO)
// El contenido sale de src/shared/ui/prerender.ts, que se carga con Vite (TypeScript e imports #).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { createServer, createServerModuleRunner } from "vite";

const server = await createServer({
  configFile: false,
  appType: "custom",
  logLevel: "error",
  cacheDir: "node_modules/.vite-prerender",
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false, ws: false },
});
try {
  const runner = createServerModuleRunner(server.environments.ssr, { hmr: false });
  const { prerenderLlmsTxt, prerenderPages } = await runner.import("/src/shared/ui/prerender.ts");
  await runner.close();
  const shell = readFileSync("dist/index.html", "utf8");
  writeFileSync("dist/app.html", shell);
  const pages = Object.entries(prerenderPages(shell));
  for (const [path, html] of pages) {
    const file = path === "/" ? "dist/index.html" : `dist/p${path}.html`;
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, html);
  }
  writeFileSync("dist/llms.txt", prerenderLlmsTxt());
  console.log(`prerender: ${pages.length} páginas públicas y llms.txt.`);
} catch (error) {
  console.error(`prerender: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
} finally {
  await server.close();
}
