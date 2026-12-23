// Servidor MCP local de MyLifeMirror (DEV-01), por stdio, para Claude Code y Claude Desktop.
// Solo lectura: el catálogo curado y la cuenta de prueba ficticia. No carga .env ni toca la base de datos.
//
// Los clientes lo lanzan con `node` directamente (ruta absoluta), nunca con `npm run`:
// npm escribe su cabecera en stdout y rompe el protocolo. Cómo conectarlo: README, "Usar el servidor MCP en local".

// En stdio, stdout es el canal del protocolo: cualquier log va a stderr.
console.log = console.error;
console.info = console.error;

import { fileURLToPath } from "node:url";
import { createServer, createServerModuleRunner } from "vite";
import { serveStdio } from "@modelcontextprotocol/server/stdio";

// El cliente lo lanza desde otra carpeta: la raíz del repo se fija aquí.
const root = fileURLToPath(new URL("..", import.meta.url));

// El código es TypeScript con imports `#modules/…`: se carga con Vite, como demo-reset.
const vite = await createServer({
  root,
  configFile: false,
  appType: "custom",
  logLevel: "silent",
  cacheDir: "node_modules/.vite-mcp",
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false, ws: false },
});
const runner = createServerModuleRunner(vite.environments.ssr, { hmr: false });
const { createMcpServer } = await runner.import("/src/devtools/mcp/createMcpServer.ts");

const handle = serveStdio(createMcpServer, { onerror: (error) => console.error("MCP:", error) });

// Cuando el cliente cierra la conexión, se cierra todo (Vite mantendría vivo el proceso).
process.stdin.on("close", async () => {
  await handle.close();
  await runner.close();
  await vite.close();
  process.exit(0);
});
