import { describe, expect, it } from "vitest";
import { CATEGORY_PAGES } from "@modules/categories/ui/categoryPages";
import { prerenderLlmsTxt, prerenderPages } from "@shared/ui/prerender";
import { AUTHOR, SITE_URL } from "@shared/ui/seo";

/** Lo esencial del `index.html` que genera Vite: el prerender rellena esto. */
const SHELL = `<!doctype html>
<html lang="es">
  <head>
    <title>MyLifeMirror · Un espejo honesto, no un examen</title>
    <meta name="description" content="Base" />
    <meta property="og:url" content="${SITE_URL}/" />
    <meta property="og:title" content="MyLifeMirror · Un espejo honesto, no un examen" />
    <meta property="og:description" content="Base" />
    <script type="module" crossorigin src="/assets/index-abc.js"></script>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`;

describe("prerender de las páginas públicas (SEO y GEO)", () => {
  const pages = prerenderPages(SHELL);

  it("una página por dirección pública, también cada categoría", () => {
    expect(Object.keys(pages).sort()).toEqual(["/", "/categorias", ...CATEGORY_PAGES.map((key) => `/categorias/${key}`), "/como-funciona", "/sobre-el-proyecto", "/ayuda", "/politica-privacidad"].sort());
  });

  it("cada una lleva en el HTML su título, descripción, canónica y vista previa propias, y el mismo JavaScript", () => {
    const salud = pages["/categorias/salud"];

    expect(salud).toContain("<title>Salud · MyLifeMirror</title>");
    expect(salud).toContain('<meta name="description" content="Cómo te encuentras: descanso, energía y cuidado de ti." />');
    expect(salud).toContain(`<link rel="canonical" href="${SITE_URL}/categorias/salud" />`);
    expect(salud).toContain(`<meta property="og:url" content="${SITE_URL}/categorias/salud" />`);
    expect(salud).toContain('<meta property="og:title" content="Salud · MyLifeMirror" />');
    expect(salud).toContain('src="/assets/index-abc.js"');
    const titles = Object.values(pages).map((html) => html.match(/<title>([^<]*)<\/title>/)?.[1]);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("el contenido general va dentro de #root, que React sustituye al arrancar: qué se puede hacer, páginas relacionadas y migas", () => {
    const salud = pages["/categorias/salud"];
    const root = salud.slice(salud.indexOf('<div id="root">'));

    expect(root).toContain("<h1>Salud</h1>");
    expect(root).toContain("<li>Elegir los hábitos que quieres cambiar y llevar la cuenta de los días.</li>");
    expect(root).toMatch(/<a href="\/categorias\/deporte">Deporte<\/a>/);
    expect(salud).toContain('"@type":"BreadcrumbList"');
    // La portada: el lema sin marcas de formato, los pasos y todas las categorías enlazadas.
    expect(pages["/"]).toContain("<h1>Un espejo honesto, no un examen.</h1>");
    for (const key of CATEGORY_PAGES) expect(pages["/"]).toContain(`<a href="/categorias/${key}">`);
  });

  it("GEO: preguntas frecuentes en «Cómo funciona» y autor y fecha de revisión en «Sobre el proyecto», visibles y como datos estructurados", () => {
    const howItWorks = pages["/como-funciona"];
    expect(howItWorks).toContain('"@type":"FAQPage"');
    expect(howItWorks).toContain("<h3>¿Necesito una cuenta?</h3>");
    expect(howItWorks).toContain('"name":"¿Necesito una cuenta?"');

    const about = pages["/sobre-el-proyecto"];
    expect(about).toContain('"@type":"AboutPage"');
    expect(about).toContain(`"author":{"@type":"Person","name":"${AUTHOR.name}"`);
    expect(about).toContain(`<a href="${AUTHOR.url}">`);
    expect(about).toContain('"lastReviewed":"');
  });

  it("llms.txt resume el sitio y enlaza todas las páginas públicas", () => {
    const llms = prerenderLlmsTxt();

    expect(llms).toMatch(/^# MyLifeMirror\n\n> /);
    for (const path of Object.keys(pages)) expect(llms).toContain(`(${SITE_URL}${path})`);
  });

  it("lo que llega de los textos se escapa", () => {
    for (const html of Object.values(pages)) expect(html.slice(html.indexOf('<div id="root">'))).not.toMatch(/<(em|br|script)\b/);
  });
});
