import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CATEGORY_PAGES } from "@modules/categories/ui/categoryPages";
import { AUTHOR, SITE_URL } from "@shared/ui/seo";

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
const PRIVATE = ["/inicio", "/perfil", "/admin", "/login", "/registro", "/olvide-password", "/restablecer-password"];

describe("SEO: lo que pueden leer los buscadores (UX-15)", () => {
  it("el sitemap tiene todas las páginas públicas, también cada categoría, y ninguna privada", () => {
    const urls = [...read("public/sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
    const expected = ["/", "/categorias", ...CATEGORY_PAGES.map((key) => `/categorias/${key}`), "/como-funciona", "/sobre-el-proyecto", "/ayuda", "/politica-privacidad"];

    expect(urls.sort()).toEqual(expected.map((path) => `${SITE_URL}${path}`).sort());
  });

  it("index.html lleva la vista previa al compartir (sin JavaScript) con la dirección pública", () => {
    const html = read("index.html");

    expect(html).toContain(`<meta property="og:url" content="${SITE_URL}/" />`);
    expect(html).toContain(`<meta property="og:image" content="${SITE_URL}/og-image.jpg" />`);
    expect(html).toMatch(/<meta name="description" content="[^"]{50,160}" \/>/);
  });

  it("los datos estructurados de index.html: el sitio, la app y su autor (sin empresa: Person, no Organization)", () => {
    const json = read("index.html").match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1] ?? "{}";
    const graph = (JSON.parse(json) as { "@graph": { "@type": string; [key: string]: unknown }[] })["@graph"];
    const byType = (type: string) => graph.find((node) => node["@type"] === type);

    expect(byType("WebSite")).toMatchObject({ url: `${SITE_URL}/`, publisher: { "@id": `${SITE_URL}/#author` } });
    expect(byType("WebApplication")).toMatchObject({ author: { "@id": `${SITE_URL}/#author` } });
    expect(byType("Person")).toMatchObject({ "@id": `${SITE_URL}/#author`, name: AUTHOR.name, url: AUTHOR.url, sameAs: [AUTHOR.url] });
  });

  it("robots.txt no deja rastrear lo privado ni la API, y apunta al sitemap", () => {
    const robots = read("public/robots.txt");

    for (const path of [...PRIVATE, "/api/"]) expect(robots).toContain(`Disallow: ${path}`);
    expect(robots).not.toMatch(/Disallow: \/categorias/);
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  });

  it("las rutas privadas y de cuenta llevan noindex en la cabecera; las públicas, no", () => {
    const { headers } = JSON.parse(read("vercel.json")) as { headers: { source: string; headers: { key: string; value: string }[] }[] };
    const noindex = headers.filter((rule) => rule.headers.some((header) => header.key === "X-Robots-Tag" && header.value.includes("noindex")));
    const matches = (path: string) => noindex.some((rule) => new RegExp(`^${rule.source}$`).test(path));

    for (const path of [...PRIVATE, "/perfil/entrevista", "/admin/x"]) expect(matches(path), path).toBe(true);
    for (const path of ["/", "/categorias", "/categorias/salud", "/como-funciona", "/ayuda", "/politica-privacidad", "/inicios"]) expect(matches(path), path).toBe(false);
    for (const path of ["/p/categorias.html", "/app.html"]) expect(matches(path), path).toBe(true);
  });

  it("cada página pública se sirve con su HTML prerenderizado; el resto de la app, con el shell", () => {
    const { rewrites } = JSON.parse(read("vercel.json")) as { rewrites: { source: string; destination: string }[] };
    // Como Vercel: la primera regla que encaja; `:nombre(a|b)` captura y se sustituye en el destino.
    const serve = (path: string) => {
      for (const { source, destination } of rewrites) {
        const names: string[] = [];
        const pattern = source.replace(/:(\w+)\(/g, (_, name: string) => (names.push(name), "("));
        const match = new RegExp(`^${pattern}$`).exec(path);
        if (match) return names.reduce((result, name, index) => result.replace(`:${name}`, match[index + 1]), destination);
      }
      return path;
    };

    expect(serve("/categorias")).toBe("/p/categorias.html");
    for (const key of CATEGORY_PAGES) expect(serve(`/categorias/${key}`)).toBe(`/p/categorias/${key}.html`);
    for (const page of ["como-funciona", "sobre-el-proyecto", "ayuda", "politica-privacidad"]) expect(serve(`/${page}`)).toBe(`/p/${page}.html`);
    for (const path of ["/inicio", "/categorias/otra", "/no-existe"]) expect(serve(path)).toBe("/app.html");
  });
});
