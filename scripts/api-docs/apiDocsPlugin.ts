import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";
import { type Plugin, createServerModuleRunner } from "vite";

type Next = () => void;

/** Lo que se sirve en /api-docs/: una lista cerrada (nada de rutas libres: ni `../` ni otros archivos). */
const FILES: Record<string, { path: (root: string) => string; type: string }> = {
  "/api-docs/": { path: (root) => join(root, "scripts/api-docs/index.html"), type: "text/html; charset=utf-8" },
  "/api-docs/init.js": { path: (root) => join(root, "scripts/api-docs/init.js"), type: "text/javascript; charset=utf-8" },
  "/api-docs/swagger-ui.css": { path: (root) => join(root, "node_modules/swagger-ui-dist/swagger-ui.css"), type: "text/css; charset=utf-8" },
  "/api-docs/swagger-ui-bundle.js": { path: (root) => join(root, "node_modules/swagger-ui-dist/swagger-ui-bundle.js"), type: "text/javascript; charset=utf-8" },
};

/** La política de contenido de producción (`vercel.json`): así, en local, una petición externa también se bloquea y se ve. */
async function productionCsp(root: string): Promise<string | undefined> {
  const config = JSON.parse(await readFile(join(root, "vercel.json"), "utf8")) as { headers?: { source: string; headers: { key: string; value: string }[] }[] };
  return config.headers?.find((entry) => entry.source === "/(.*)")?.headers.find((header) => header.key === "Content-Security-Policy")?.value;
}

/**
 * Sirve la documentación de la API en /api-docs/ (Swagger UI), con `openapi.json` generado al
 * momento desde los controladores: siempre al día, sin regenerar. Solo en local: es un plugin de
 * `npm run dev:local` (`apply: "serve"`), no entra en el build ni añade una función de Vercel.
 */
export function createApiDocsMiddleware({ root, loadDocument }: { root: string; loadDocument: () => Promise<unknown> }) {
  return async (req: IncomingMessage, res: ServerResponse, next: Next) => {
    const path = (req.url ?? "").split("?")[0];
    if (path === "/api-docs") {
      res.writeHead(302, { Location: "/api-docs/" });
      return res.end();
    }
    if (!path.startsWith("/api-docs/")) return next();

    const headers: Record<string, string> = { "Cache-Control": "no-store" };
    const csp = await productionCsp(root);
    if (csp) headers["Content-Security-Policy"] = csp;
    try {
      if (path === "/api-docs/openapi.json") {
        res.writeHead(200, { ...headers, "Content-Type": "application/json; charset=utf-8" });
        return res.end(JSON.stringify(await loadDocument()));
      }
      const file = FILES[path];
      if (!file) {
        res.writeHead(404, { ...headers, "Content-Type": "text/plain; charset=utf-8" });
        return res.end("No encontrado");
      }
      const content = await readFile(file.path(root));
      res.writeHead(200, { ...headers, "Content-Type": file.type });
      res.end(content);
    } catch (error) {
      res.writeHead(500, { ...headers, "Content-Type": "text/plain; charset=utf-8" });
      res.end(`No se pudo generar la documentación: ${error instanceof Error ? error.message : String(error)}`);
    }
  };
}

/** El plugin de Vite: solo con el servidor de desarrollo (`npm run dev:local`). */
export function apiDocs(): Plugin {
  return {
    name: "mylifemirror-api-docs",
    apply: "serve",
    configureServer(server) {
      const root = server.config.root;
      // Cada vez, un "runner" nuevo: el documento refleja el código de ese momento.
      async function loadDocument() {
        const runner = createServerModuleRunner(server.environments.ssr, { hmr: false });
        try {
          const files = (await readdir(join(root, "api"), { recursive: true })).filter((file) => file.endsWith(".ts")).sort();
          const modules = [];
          for (const file of files) modules.push({ file, handler: (await runner.import(join(root, "api", file))).default });
          const { buildOpenApiDocument } = await runner.import(join(root, "src/shared/infrastructure/http/openapi/buildOpenApiDocument.ts"));
          const { version } = JSON.parse(await readFile(join(root, "package.json"), "utf8")) as { version: string };
          return buildOpenApiDocument({ modules, version });
        } finally {
          await runner.close();
        }
      }
      // Directamente (no en la función que devuelve configureServer): así va antes de la SPA de Vite.
      server.middlewares.use(createApiDocsMiddleware({ root, loadDocument }));
    },
  };
}
