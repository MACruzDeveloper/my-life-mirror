import { STANDARD_CATEGORIES } from "#modules/categories/domain/standardCategories.js";
import { connectionsOf } from "#modules/categories/domain/categoryConnections.js";
import helplines from "#modules/wellbeing/domain/catalog/helplines.json" with { type: "json" };
import es from "./i18n/locales/es.json" with { type: "json" };
import { AUTHOR, CONTACT_EMAIL, CONTENT_REVIEWED, SITE_URL } from "./seo.js";

/**
 * SEO y GEO: el HTML de cada página pública con su contenido general ya escrito, para quien
 * no ejecuta JavaScript (vistas previas al compartir, asistentes de IA, y Google en su primera
 * pasada). Lo usa `scripts/prerender.mjs` tras `vite build`: una copia del `index.html` por
 * dirección, con su título, descripción, canónica y vista previa, y dentro de `#root` lo
 * esencial de la página. React sustituye ese contenido al arrancar (`createRoot`); mientras
 * tanto va oculto a la vista (`.mlm-prerender` en `index.html`), sin saltos.
 * Solo textos comunes, en español (el idioma por defecto): nada de ninguna persona.
 * Cada página lleva además sus datos estructurados (migas, lista de categorías, preguntas
 * frecuentes, «Sobre el proyecto»), siempre de lo que se ve en ella. `llms.txt`, también de aquí.
 */

const BRAND = "MyLifeMirror";

interface PublicPage {
  readonly title: string;
  readonly description: string;
  /** HTML ya escapado. */
  readonly body: string;
  readonly breadcrumbs?: readonly { name: string; path: string }[];
  /** Datos estructurados propios de la página (schema.org), aparte de las migas. */
  readonly structuredData?: Record<string, unknown>;
}

const person = { "@type": "Person", name: AUTHOR.name, url: AUTHOR.url };
const absolute = (path: string) => `${SITE_URL}${path}`;
const faq = es.comoFunciona.preguntas;
const reviewedOn = new Intl.DateTimeFormat("es", { dateStyle: "long", timeZone: "UTC" }).format(new Date(CONTENT_REVIEWED));
const ABOUT_SECTIONS = ["queEs", "quien", "contenido", "ia", "limites"] as const;

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/**
 * Un texto traducido, escapado y sin sus marcas de formato (`<em>`, `<br/>`, las únicas que usan).
 * Primero se escapa y luego se quitan esas marcas ya escapadas: sin ningún `<` en el texto, no hay
 * forma de que quitar algo deje una etiqueta (lo que avisa CodeQL al quitar etiquetas con una regex).
 */
const plain = (text: string) => escapeHtml(text).replace(/&lt;br\s*\/?&gt;/g, " ").replace(/&lt;\/?em&gt;/g, "");
const paragraph = (text: string) => `<p>${plain(text)}</p>`;
const list = (items: readonly string[]) => `<ul>${items.map((item) => `<li>${plain(item)}</li>`).join("")}</ul>`;
const link = (path: string, text: string) => `<a href="${path}">${plain(text)}</a>`;

const categories = STANDARD_CATEGORIES.map(({ key, translations }) => ({ key, ...translations.es }));
const categoryName = (key: string) => categories.find((category) => category.key === key)?.name ?? key;
const categoryLinks = `<ul>${categories.map(({ key, name, description }) => `<li>${link(`/categorias/${key}`, name)}: ${plain(description)}</li>`).join("")}</ul>`;
const signUp = `<h2>${plain(es.paginasPublicas.ctaTitulo)}</h2>${paragraph(es.paginasPublicas.ctaTexto)}<p>${link("/registro", es.landing.crearCuenta)} · ${link("/como-funciona", es.guia.comoFunciona)}</p>`;

/** Los textos con `{{autor}}` ya sustituido. */
const aboutText = (text: string) => text.replace("{{autor}}", AUTHOR.name);

/** "Tu privacidad en 5 segundos" (`PrivacyAtAGlance`), igual que en la página. */
const privacyAtAGlance = `<h2>${plain(es.confianza.titulo)}</h2><ul>${Object.values(es.confianza.puntos).map(({ titulo, texto }) => `<li>${plain(titulo)}: ${plain(texto)}</li>`).join("")}</ul>`;

/** El texto de un apartado de la política: "Qué datos" lleva su lista y su cierre; "Contacto", el email con su enlace. */
function policyText(section: (typeof PRIVACY_SECTIONS)[number]): string {
  const policy = es.politicaPrivacidad;
  if (section === "queDatos") return `${paragraph(policy.queDatosTexto)}${list(policy.queDatosLista)}${paragraph(policy.queDatosCierre)}`;
  if (section === "contacto") {
    const [before, after = ""] = policy.contactoTexto.split("<email>{{email}}</email>");
    return `<p>${plain(before)}<a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>${plain(after)}</p>`;
  }
  return paragraph(policy[`${section}Texto`]);
}

const PRIVACY_SECTIONS = ["queDatos", "datosSensibles", "paraQue", "donde", "cuantoTiempo", "ia", "iaSugerencias", "compartidas", "videos", "tusDerechos", "contacto"] as const;

function pages(): Record<string, PublicPage> {
  const result: Record<string, PublicPage> = {
    "/": {
      title: es.seo.portada,
      description: es.seo.descripcion,
      body: `<h1>${plain(es.landing.lema)}</h1>${paragraph(es.landing.subtitulo)}${paragraph(es.landing.descripcion)}<h2>${plain(es.guia.comoFunciona)}</h2>${list(es.guia.pasos)}<h2>${plain(es.paginasCategoria.titulo)}</h2>${categoryLinks}${signUp}`,
    },
    "/categorias": {
      title: `${es.paginasCategoria.titulo} · ${BRAND}`,
      description: es.seo.categorias,
      body: `<h1>${plain(es.paginasCategoria.titulo)}</h1>${paragraph(es.paginasPublicas.categoriasIntro)}${categoryLinks}${signUp}`,
      breadcrumbs: [{ name: es.paginasCategoria.titulo, path: "/categorias" }],
      structuredData: {
        "@type": "ItemList",
        name: es.paginasCategoria.titulo,
        itemListElement: categories.map(({ key, name }, index) => ({ "@type": "ListItem", position: index + 1, name, url: absolute(`/categorias/${key}`) })),
      },
    },
    "/como-funciona": {
      title: `${es.guia.comoFunciona} · ${BRAND}`,
      description: es.seo.comoFunciona,
      body: `<h1>${plain(es.guia.comoFunciona)}</h1>${paragraph(es.landing.descripcion)}${list(es.guia.pasos)}<h2>${plain(es.comoFunciona.privacidadTitulo)}</h2>${paragraph(es.comoFunciona.privacidad)}${privacyAtAGlance}<h2>${plain(es.comoFunciona.preguntasTitulo)}</h2>${faq
        .map(({ pregunta, respuesta }) => `<h3>${plain(pregunta)}</h3>${paragraph(respuesta)}`)
        .join("")}<p>${link("/categorias", es.paginasCategoria.titulo)} · ${link("/sobre-el-proyecto", es.sobreProyecto.titulo)} · ${link("/registro", es.landing.crearCuenta)}</p>`,
      structuredData: {
        "@type": "FAQPage",
        mainEntity: faq.map(({ pregunta, respuesta }) => ({ "@type": "Question", name: pregunta, acceptedAnswer: { "@type": "Answer", text: respuesta } })),
      },
    },
    "/sobre-el-proyecto": {
      title: `${es.sobreProyecto.titulo} · ${BRAND}`,
      description: es.seo.sobreProyecto,
      body: `<h1>${plain(es.sobreProyecto.titulo)}</h1>${ABOUT_SECTIONS.map((section) => `<h2>${plain(es.sobreProyecto[`${section}Titulo`])}</h2>${paragraph(aboutText(es.sobreProyecto[section]))}`).join("")}<p><a href="${AUTHOR.url}">${plain(aboutText(es.sobreProyecto.perfil))}</a></p><p>${plain(es.sobreProyecto.ayuda)} ${link("/ayuda", es.breadcrumbs.ayuda)}</p>${paragraph(es.sobreProyecto.revisado.replace("{{fecha}}", reviewedOn))}`,
      structuredData: { "@type": "AboutPage", name: es.sobreProyecto.titulo, url: absolute("/sobre-el-proyecto"), author: person, lastReviewed: CONTENT_REVIEWED, about: { "@id": `${SITE_URL}/#app` } },
    },
    "/ayuda": {
      title: `${es.breadcrumbs.ayuda} · ${BRAND}`,
      description: es.seo.ayuda,
      body: `<h1>${plain(es.ayuda.titulo)}</h1>${paragraph(es.ayuda.intro)}<ul>${helplines
        .map((line) => {
          const text = es.ayuda.lineas[line.key as keyof typeof es.ayuda.lineas];
          const contact = "phone" in line && line.phone ? ` (${escapeHtml(line.phone)})` : "url" in line && line.url ? ` (${escapeHtml(line.url)})` : "";
          return `<li>${plain(text.nombre)}${contact}: ${plain(text.disponibilidad)}</li>`;
        })
        .join("")}</ul>${paragraph(es.ayuda.peligro)}${paragraph(es.ayuda.aviso)}`,
    },
    "/politica-privacidad": {
      title: `${es.breadcrumbs.politicaPrivacidad} · ${BRAND}`,
      description: es.seo.privacidad,
      body: `<h1>${plain(es.politicaPrivacidad.titulo)}</h1>${privacyAtAGlance}${PRIVACY_SECTIONS.map((section) => `<h2>${plain(es.politicaPrivacidad[`${section}Titulo`])}</h2>${policyText(section)}`).join("")}`,
    },
  };
  const possibilities: Record<string, readonly string[]> = es.paginasPublicas.posibilidades;
  for (const { key, name, description } of categories) {
    const related = connectionsOf(key);
    result[`/categorias/${key}`] = {
      title: `${name} · ${BRAND}`,
      description,
      body: `<h1>${plain(name)}</h1>${paragraph(description)}<h2>${plain(es.paginasPublicas.titulo)}</h2>${list(possibilities[key] ?? [])}${paragraph(es.paginasPublicas.comunes)}${
        related.length > 0 ? `<h2>${plain(es.conectado.titulo)}</h2><ul>${related.map((to) => `<li>${link(`/categorias/${to}`, categoryName(to))}</li>`).join("")}</ul>` : ""
      }<p>${link("/categorias", es.paginasCategoria.titulo)}</p>${signUp}`,
      breadcrumbs: [
        { name: es.paginasCategoria.titulo, path: "/categorias" },
        { name, path: `/categorias/${key}` },
      ],
    };
  }
  return result;
}

function jsonLd(data: Record<string, unknown>): string {
  // `<` escapado: el texto no puede cerrar el bloque de datos.
  const json = JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
  return `<script type="application/ld+json">${json}</script>`;
}

function breadcrumbJsonLd(items: readonly { name: string; path: string }[]): string {
  const list = [{ name: BRAND, path: "/" }, ...items].map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: absolute(item.path) }));
  return jsonLd({ "@type": "BreadcrumbList", itemListElement: list });
}

/** Cambia el `content` de una etiqueta `<meta>` del shell; falla si no está (el `index.html` cambió). */
function setMeta(html: string, attribute: "name" | "property", name: string, value: string): string {
  const pattern = new RegExp(`(<meta ${attribute}="${name}" content=")[^"]*(")`);
  if (!pattern.test(html)) throw new Error(`prerender: falta <meta ${attribute}="${name}"> en index.html`);
  return html.replace(pattern, `$1${escapeHtml(value)}$2`);
}

function render(shell: string, path: string, page: PublicPage): string {
  let html = shell.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(page.title)}</title>`);
  html = setMeta(html, "name", "description", page.description);
  html = setMeta(html, "property", "og:url", `${SITE_URL}${path}`);
  html = setMeta(html, "property", "og:title", page.title);
  html = setMeta(html, "property", "og:description", page.description);
  const head = `<link rel="canonical" href="${SITE_URL}${path}" />${page.breadcrumbs ? breadcrumbJsonLd(page.breadcrumbs) : ""}${page.structuredData ? jsonLd(page.structuredData) : ""}`;
  html = html.replace("</head>", `    ${head}\n  </head>`);
  if (!html.includes('<div id="root"></div>')) throw new Error("prerender: falta <div id=\"root\"></div> en index.html");
  return html.replace('<div id="root"></div>', `<div id="root"><div class="mlm-prerender">${page.body}</div></div>`);
}

/** El HTML de cada página pública, por su dirección, a partir del `index.html` que genera Vite. */
export function prerenderPages(shell: string): Record<string, string> {
  return Object.fromEntries(Object.entries(pages()).map(([path, page]) => [path, render(shell, path, page)]));
}

/**
 * `llms.txt` (llmstxt.org): un resumen del sitio en Markdown para los asistentes de IA, con un
 * enlace a cada página pública. Pocos lo leen todavía; es barato y sale de los mismos textos.
 */
export function prerenderLlmsTxt(): string {
  const all = pages();
  const entry = (path: string) => `- [${all[path].title.replace(` · ${BRAND}`, "")}](${absolute(path)}): ${all[path].description}`;
  const categoryPaths = Object.keys(all).filter((path) => path.startsWith("/categorias/"));
  const otherPaths = Object.keys(all).filter((path) => !path.startsWith("/categorias/"));
  return [
    `# ${BRAND}`,
    "",
    `> ${es.seo.descripcion}`,
    "",
    `${es.comoFunciona.privacidad} ${aboutText(es.sobreProyecto.quien)}`,
    "",
    "## Páginas",
    "",
    ...otherPaths.map(entry),
    "",
    "## Categorías",
    "",
    ...categoryPaths.map(entry),
    "",
  ].join("\n");
}
