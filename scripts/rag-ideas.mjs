// DEV-02: ideas nuevas para el catálogo desde fuentes externas (RAG local).
//
//   npm run rag:fetch [-- --category <clave>]        descarga el texto de las fuentes de rag/sources.json
//                                                     a rag/sources/ (fuera de Git). Solo esas URL.
//   npm run agent:ideas -- --category <clave>         propone ideas con el modelo simulado (sin red ni gasto)
//   npm run agent:ideas -- --category <clave> --real  con la API de Anthropic: GASTA saldo (~0,001 USD)
//
// Las propuestas son para el autor: nada se escribe en el catálogo. El informe completo
// (fragmentos usados, propuestas aceptadas y descartadas, tokens y coste) va a test-results/agent-runs/.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { createServer, createServerModuleRunner } from "vite";

const args = process.argv.slice(2);
const mode = args[0] === "fetch" ? "fetch" : "propose";
const real = args.includes("--real");
const categoryIndex = args.indexOf("--category");
const category = categoryIndex >= 0 ? args[categoryIndex + 1] : undefined;
const SOURCES_DIR = "rag/sources";
const FRAGMENTS = 8;

if (mode === "propose" && (!category || category.startsWith("--"))) {
  console.error("Falta la categoría: npm run agent:ideas -- --category deporte [--real]");
  process.exit(1);
}

let apiKey = "";
if (mode === "propose" && real) {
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
}

// El código es TypeScript con imports `#modules/…`: se carga con Vite, como demo-reset.
const server = await createServer({
  configFile: false,
  appType: "custom",
  logLevel: "error",
  cacheDir: "node_modules/.vite-rag",
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false, ws: false },
});
try {
  const runner = createServerModuleRunner(server.environments.ssr, { hmr: false });
  const load = (path) => runner.import(path);
  const { SourceManifest } = await load("/src/devtools/rag/sourceManifest.ts");
  const sources = SourceManifest.parse(JSON.parse(readFileSync("rag/sources.json", "utf8"))).filter((source) => !category || source.categories.includes(category));
  if (sources.length === 0) throw new Error(`No hay fuentes${category ? ` para "${category}"` : ""} en rag/sources.json.`);

  if (mode === "fetch") {
    const { htmlToText } = await load("/src/devtools/rag/htmlToText.ts");
    mkdirSync(SOURCES_DIR, { recursive: true });
    for (const source of sources) {
      const response = await fetch(source.url, { headers: { "user-agent": "MyLifeMirror-dev-source-fetch" }, redirect: "error" });
      if (!response.ok) throw new Error(`${source.id}: HTTP ${response.status}`);
      let text;
      try {
        text = htmlToText(await response.text(), source);
      } catch (error) {
        throw new Error(`${source.id}: ${error.message} (¿ha cambiado la página?)`);
      }
      writeFileSync(`${SOURCES_DIR}/${source.id}.txt`, text + "\n");
      console.log(`${source.id}: ${text.split(/\s+/).length} palabras`);
    }
    console.log(`\nTexto en ${SOURCES_DIR}/ (fuera de Git). Revísalo antes de usarlo: npm run agent:ideas -- --category <clave>\n`);
  } else {
    const { chunkText, createSearchIndex } = await load("/src/devtools/rag/searchIndex.ts");
    const { proposeIdeas } = await load("/src/devtools/rag/proposeIdeas.ts");
    const { FakeIdeaProposalModel } = await load("/src/devtools/rag/FakeIdeaProposalModel.ts");
    const { STANDARD_CATEGORIES } = await load("/src/modules/categories/domain/standardCategories.ts");
    const { createCatalogQueries } = await load("/src/modules/recommendations/application/CatalogQueries.ts");
    const { JsonIdeaTexts } = await load("/src/modules/recommendations/infrastructure/JsonIdeaTexts.ts");
    const { AnthropicStructuredModel, estimateCostUsd } = await load("/src/modules/recommendations/infrastructure/anthropic/AnthropicStructuredModel.ts");

    const standard = STANDARD_CATEGORIES.find((candidate) => candidate.key === category);
    if (!standard) throw new Error(`Categoría desconocida: ${category}`);
    const missing = sources.filter((source) => !existsSync(`${SOURCES_DIR}/${source.id}.txt`));
    if (missing.length) throw new Error(`Faltan textos (${missing.map((source) => source.id).join(", ")}). Antes: npm run rag:fetch -- --category ${category}`);

    const chunks = sources.flatMap((source) => chunkText(source.id, readFileSync(`${SOURCES_DIR}/${source.id}.txt`, "utf8")));
    const queries = createCatalogQueries(new JsonIdeaTexts());
    const es = queries.listIdeas({ category, locale: "es" });
    const en = queries.listIdeas({ category, locale: "en" });
    const currentIdeas = es.map((idea) => ({ key: idea.key, es: idea.text, en: en.find((other) => other.key === idea.key)?.text ?? "" }));
    const names = { es: standard.translations.es.name, en: standard.translations.en.name };
    const query = [names.es, names.en, standard.translations.es.description, ...currentIdeas.map((idea) => idea.es)].join(" ");
    const fragments = createSearchIndex(chunks).search(query, FRAGMENTS);
    console.log(`\n${chunks.length} fragmentos de ${sources.length} fuentes; se envían los ${fragments.length} más relevantes.`);

    const usages = [];
    let model;
    if (real) {
      console.log("AVISO: ejecución REAL con la API de Anthropic: gasta saldo (~0,001 USD, una llamada).\n");
      const { default: Anthropic } = await import("@anthropic-ai/sdk");
      model = new AnthropicStructuredModel(new Anthropic({ apiKey, timeout: 60_000, maxRetries: 0 }), { onUsage: (usage) => usages.push(usage), maxTokens: 4000 });
    } else {
      console.log("Ejecución simulada (sin red ni gasto). Para la real: --real\n");
      model = new FakeIdeaProposalModel();
    }

    const result = await proposeIdeas({ model, category, categoryNames: names, currentIdeas, chunks: fragments });
    const costUsd = usages.reduce((sum, usage) => sum + estimateCostUsd(usage), 0);
    for (const usage of usages) console.log(`Tokens: entrada ${usage.inputTokens}, salida ${usage.outputTokens} | ${costUsd.toFixed(5)} USD`);

    console.log(`\nPropuestas: ${result.proposals.length}. Aceptadas: ${result.accepted.length}. Descartadas: ${result.discarded.length}.\n`);
    for (const proposal of result.accepted) {
      console.log(`+ ES: ${proposal.textEs}\n  EN: ${proposal.textEn}\n  Fuente: ${proposal.sourceId} — "${proposal.quote}"\n  Por qué: ${proposal.why}\n`);
    }
    for (const { proposal, reason } of result.discarded) console.log(`- Descartada (${reason === "quote" ? "la cita no está en la fuente" : "no pasa el filtro"}): ${proposal.textEs}`);

    mkdirSync("test-results/agent-runs", { recursive: true });
    const file = `test-results/agent-runs/${new Date().toISOString().replace(/[:.]/g, "-")}-ideas-${category}${real ? "" : "-simulada"}.json`;
    const sourcesUsed = sources.filter((source) => fragments.some((fragment) => fragment.sourceId === source.id)).map(({ id, title, publisher, url, license, lastUpdated }) => ({ id, title, publisher, url, license, lastUpdated }));
    writeFileSync(file, JSON.stringify({ category, real, sources: sourcesUsed, fragments, ...result, usages, costUsd }, null, 2) + "\n");
    console.log(`\nInforme completo en ${file}\n`);
  }
  await runner.close();
} catch (error) {
  console.error(`\nNo se pudo completar: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
} finally {
  await server.close();
}
