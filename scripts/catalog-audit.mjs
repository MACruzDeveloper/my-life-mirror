// `npm run agent:catalog -- --category <clave>`: el agente revisor del catálogo (DEV-01).
// Lee las ideas curadas de una categoría en los dos idiomas y devuelve un informe; no cambia nada.
//
//   --category <clave>   obligatorio: la clave de la categoría (deporte, vidaSocial…) o "general"
//   --real               usa la API de Anthropic (GASTA saldo; tope de 0,05 USD por ejecución).
//                        Sin él, un cliente simulado sin red ni gasto.
//
// Escribe cada paso en la consola y la ejecución completa en test-results/agent-runs/ (fuera de Git).
import { mkdirSync, writeFileSync } from "node:fs";
import { createServer, createServerModuleRunner } from "vite";

const args = process.argv.slice(2);
const real = args.includes("--real");
const category = args[args.indexOf("--category") + 1];

if (!args.includes("--category") || !category || category.startsWith("--")) {
  console.error("Falta la categoría: npm run agent:catalog -- --category deporte [--real]");
  process.exit(1);
}

let apiKey = "";
if (real) {
  try {
    process.loadEnvFile(".env");
  } catch {
    // sin .env: se comprueba abajo
  }
  apiKey = process.env.ANTHROPIC_API_KEY ?? "";
  if (!apiKey) {
    console.error("Falta ANTHROPIC_API_KEY en .env (hace falta para --real).");
    process.exit(1);
  }
  console.log("\nAVISO: ejecución REAL con la API de Anthropic: gasta saldo (tope de 0,05 USD).\n");
} else {
  console.log("\nEjecución simulada (sin red ni gasto). Para la real: --real\n");
}

// El código es TypeScript con imports `#modules/…`: se carga con Vite, como demo-reset.
const server = await createServer({
  configFile: false,
  appType: "custom",
  logLevel: "error",
  cacheDir: "node_modules/.vite-agent",
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false, ws: false },
});
try {
  const runner = createServerModuleRunner(server.environments.ssr, { hmr: false });
  const { auditCategory } = await runner.import("/src/devtools/catalogAudit/catalogAuditAgent.ts");
  const { FakeCatalogAuditClient } = await runner.import("/src/devtools/catalogAudit/FakeCatalogAuditClient.ts");
  const { createCatalogQueries } = await runner.import("/src/modules/recommendations/application/CatalogQueries.ts");
  const { JsonIdeaTexts } = await runner.import("/src/modules/recommendations/infrastructure/JsonIdeaTexts.ts");

  const queries = createCatalogQueries(new JsonIdeaTexts());
  if (!queries.listCategories().includes(category)) {
    console.error(`Categoría desconocida: ${category}. Las que hay: ${queries.listCategories().join(", ")}`);
    process.exitCode = 1;
  } else {
    let client;
    if (real) {
      const { default: Anthropic } = await import("@anthropic-ai/sdk");
      client = new Anthropic({ apiKey, timeout: 60_000, maxRetries: 0 });
    } else {
      client = new FakeCatalogAuditClient();
    }
    const run = await auditCategory({
      client,
      queries,
      category,
      onStep: (step) => {
        const { inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens } = step.usage;
        const tools = step.toolCalls.length ? ` → ${step.toolCalls.join(", ")}` : "";
        console.log(
          `Paso ${step.iteration}: ${step.stopReason}${tools} | entrada ${inputTokens}, salida ${outputTokens}, caché leída ${cacheReadTokens}, escrita ${cacheWriteTokens} | acumulado ${step.costUsd.toFixed(5)} USD`,
        );
      },
    });

    console.log(`\nEstado: ${run.status}. Coste: ${run.costUsd.toFixed(5)} USD.`);
    if (run.result) {
      console.log(`Ideas revisadas: ${run.result.checkedKeys.length}. Hallazgos: ${run.result.findings.length}${run.discardedFindings ? ` (descartados ${run.discardedFindings} sobre ideas no leídas)` : ""}.`);
      for (const finding of run.result.findings) console.log(`- ${finding.key} [${finding.locale}] ${finding.rule}: "${finding.excerpt}" → ${finding.suggestion}`);
    }
    mkdirSync("test-results/agent-runs", { recursive: true });
    const file = `test-results/agent-runs/${new Date().toISOString().replace(/[:.]/g, "-")}-${category}${real ? "" : "-simulada"}.json`;
    writeFileSync(file, JSON.stringify({ category, real, ...run }, null, 2) + "\n");
    console.log(`\nEjecución completa en ${file}\n`);
    if (run.status !== "done") process.exitCode = 1;
  }
  await runner.close();
} catch (error) {
  console.error(`\nNo se pudo completar: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
} finally {
  await server.close();
}
