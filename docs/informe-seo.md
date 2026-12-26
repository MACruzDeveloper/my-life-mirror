# Informe SEO: tareas propuestas y tareas por revisar

Revisado el 20 dic. 2026, en la rama `feature/social-life-page`. Solo análisis: no se ha cambiado ningún archivo. Las rutas de archivo son relativas a la raíz del repositorio.

## Estado (25 dic. 2026)

- **Decidido distinto a este informe:** las categorías son públicas en sus mismas direcciones (`/categorias/:clave`), no en `/guias/:slug`, con un componente aparte para la versión sin sesión (`PublicCategoryPage`) y endpoints públicos de solo lectura ([UX-15](user-stories/UX-15-paginas-publicas.md)). Con eso, el riesgo del apartado 3 (que se cuele un dato privado) lo vigila un test que comprueba qué endpoints se llaman sin sesión.
- **Hecho (apartado 2.1, rama `feature/seo-basics`):**
  - metadatos base, Open Graph, `theme-color`, imagen para compartir (`public/og-image.jpg`) y JSON-LD `WebApplication` en `index.html`;
  - `robots.txt` y `sitemap.xml` con las páginas públicas, las doce categorías incluidas;
  - `X-Robots-Tag: noindex` para lo privado y las pantallas de cuenta (`vercel.json`);
  - la página «no encontrada», con `noindex`;
  - título, descripción y canónica por página pública (`PageMeta`);
  - el `h1` de la portada, ya con intención (el lema);
  - **prerender de las páginas públicas** (apartados 2.2 y 4, sin dependencias, SSR ni framework nuevo).
  Un test (`tests/public/seo.test.ts`) comprueba que el sitemap, `robots.txt`, las cabeceras, las reescrituras e `index.html` siguen de acuerdo.
- **Cómo funciona el prerender:** tras `vite build`, `scripts/prerender.mjs` escribe una copia de `index.html` por página pública con su título, descripción, canónica, vista previa y, en las categorías, migas en JSON-LD (`BreadcrumbList`). Dentro de `#root` va el contenido general en HTML sencillo: qué se puede hacer, las páginas relacionadas, los pasos, las líneas de ayuda, la política. Sale de `shared/ui/prerender.ts`, con los mismos textos (`es.json`) y datos (`STANDARD_CATEGORIES`, `connections.json`, `helplines.json`) que la app; en español, el idioma por defecto. Los archivos: `dist/index.html` (portada), `dist/p/…` (el resto, servidos por las reescrituras de `vercel.json`, con `noindex` si se piden directamente) y `dist/app.html` (el shell vacío, para las demás rutas de la app).
  - React sustituye ese contenido al arrancar; hasta entonces va oculto a la vista (`.mlm-prerender`, en `index.html`), así que no hay salto ni parpadeo.
  - Ayuda sobre todo al **GEO y a las vistas previas**: los asistentes de IA (GPTBot, ClaudeBot, PerplexityBot) y WhatsApp o LinkedIn no ejecutan JavaScript. Google sí lo ejecuta, pero en una segunda pasada que puede tardar días: con el prerender, indexa desde la primera.
  - Las categorías sensibles (Pareja, Espiritualidad, Salud) también se prerenderizan e indexan: es contenido general, igual para todo el mundo (decisión del autor, 25 dic. 2026).
  - Para cambiar el contenido, se edita `prerender.ts`; para una página pública nueva, también su reescritura (lo avisa `tests/shared/ui/prerender.test.ts`).
- **GEO (25 dic. 2026):**
  - **«Sobre el proyecto»** (`/sobre-el-proyecto`, en el pie de todas las páginas): qué es, quién lo hace, cómo se escribe el contenido, qué hace la IA y qué no, lo que la app no es y la fecha de la última revisión. El autor sale con su alias y su perfil de GitHub, por decisión suya (`AUTHOR` en `shared/ui/seo.ts`). Al revisar el contenido general, actualizar `CONTENT_REVIEWED`.
  - **Preguntas frecuentes** en «Cómo funciona», visibles y como `FAQPage`. Google ya solo muestra este resultado enriquecido a webs oficiales de salud o de la Administración, pero otros buscadores y los asistentes de IA sí lo leen.
  - **Datos estructurados:** en `index.html`, un grafo con `WebSite`, `WebApplication` y su autor (`Person`: sin empresa detrás, `Organization` no encaja); por página, `BreadcrumbList` en las categorías, `ItemList` en Categorías, `FAQPage` en «Cómo funciona» y `AboutPage` (con autor y `lastReviewed`) en «Sobre el proyecto».
  - **`llms.txt`**, generado con el prerender: un resumen del sitio y un enlace a cada página pública, para los asistentes de IA.
  - **Descartado:** `Product` (no se vende nada: `WebApplication` con su oferta gratuita ya lo cubre), valoraciones (no hay reseñas reales y no se inventan) y `HowTo` (Google lo retiró en 2023).
- **Search Console:** el sitio se verifica con el archivo `public/googled23cc85697989405.html` (propiedad por prefijo de URL, `https://my-life-mirror.vercel.app/`). **No se borra:** sin él, Google deja de reconocer al autor como propietario. Al llegar a producción, el autor envía el sitemap.
- **Pendiente:** la imagen de la portada descubrible para el LCP, las decisiones del apartado 4 y lo marcado como hecho por otras tareas en el 2.2 (pantallas en archivos aparte, inglés bajo demanda).

## 1. Contexto

- **Producción:** v1.4.3. Estamos en la Fase 2: se trabaja solo en `develop` y no se despliega hasta que lo decida el autor. Ninguna tarea de este informe se notará en Google hasta el próximo despliegue.
- **Cómo se pinta la app:** es una SPA (React 19 + Vite + MUI, react-router 8) que se pinta entera en el navegador. El HTML que llega al buscador es `<div id="root"></div>` con un `<title>MyLifeMirror</title>` fijo (`index.html:7-10`).
- **Qué es público hoy** (`src/App.tsx:36-48`):
  - `/`, `/ayuda` y `/politica-privacidad`, con contenido.
  - `/registro`, `/login`, `/olvide-password` y `/restablecer-password`, que no deben indexarse.
  - Todo lo demás pasa por `ProtectedRoute`, que manda a `/login`. Eso incluye las 12 páginas de categoría (`/categorias/:key`, `src/modules/categories/ui/CategoryPage.tsx:81-87`).
- **Lo que se ha comprobado en producción** (solo lectura):
  - `/robots.txt` y `/sitemap.xml` responden 404.
  - Una URL inventada responde 200 con la pantalla en blanco (soft 404).
- **Peso del JavaScript:** un solo archivo JS de 2,17 MB (687 KB con gzip) en el build local de develop. El TODO (`docs/TODO.md:58`) todavía dice 303 kB; el dato está desfasado.
- **Veredicto: con matices.** Lo valioso de la app está detrás del login y trae datos sensibles. Sí merece la pena:
  - la higiene técnica básica (menos de 1 día);
  - y, sobre todo, la mejora futura de abrir **la parte general** de las landings de categorías. Es el único contenido que ya existe y podría posicionar y ser citado por asistentes de IA (GEO).

Resultados de búsqueda que se han mirado:

- En "rueda de la vida / wheel of life" mandan herramientas gratuitas sin registro (Noomii, LifeWheel) y medios con mucha autoridad (positivepsychology.com, Psicología y Mente, Hotmart).
- En "mejorar mi vida social" mandan Mayo Clinic, HelpGuide y la prensa.

Es un nicho YMYL (bienestar y salud): Google exige autor, fuentes y avisos claros.

---

## 2. Tareas propuestas

### 2.1 Victorias rápidas (menos de 1 día, sin dependencias nuevas y sin tocar la CSP)

- [ ] **Metadatos base en `index.html`**
  - Qué: añadir `meta description`, `link rel="canonical"`, Open Graph (`og:title`, `og:description`, `og:image`, `og:url`, `og:locale=es_ES`, `og:site_name`), `twitter:card=summary_large_image` y `theme-color` (sacado de `PALETTE`). Crear la imagen `public/og-image.jpg` (1200x630).
  - Dónde: `index.html:3-8`.
  - Por qué: Google, WhatsApp y LinkedIn no ejecutan JS para la vista previa; hoy solo ven "MyLifeMirror". La imagen es del mismo origen, así que la CSP no cambia.
  - Hecho cuando: el validador de vistas previas (opengraph.xyz o el depurador de LinkedIn) muestra título, texto e imagen de la URL de una vista previa.

- [ ] **JSON-LD `WebApplication` + `Organization`**
  - Qué: un `<script type="application/ld+json">` en `index.html`.
  - Por qué: que el buscador entienda qué es la app. Es un bloque de datos, no de código, así que `script-src 'self'` no lo bloquea.
  - Hecho cuando: pasa sin errores en la Prueba de resultados enriquecidos de Google.

- [ ] **`public/robots.txt`**
  - Qué: `Disallow` para `/inicio`, `/perfil`, `/categorias`, `/admin` y `/api/`, más la línea `Sitemap:`.
  - Por qué: no gastar rastreo en pantallas privadas.
  - Hecho cuando: `curl <url>/robots.txt` responde 200.

- [ ] **`public/sitemap.xml` estático**
  - Qué: incluir `/`, `/ayuda` y `/politica-privacidad`. Las guías de categoría entran cuando existan (apartado 3).
  - Hecho cuando: Search Console lo lee sin errores.

- [ ] **`X-Robots-Tag: noindex, nofollow` para las rutas privadas y de cuenta**
  - Qué: un bloque más en `headers` de `vercel.json` (hoy en `vercel.json:12-41`), con source `/(inicio|perfil|categorias|admin|login|registro|olvide-password|restablecer-password)(.*)`.
  - Por qué: el rewrite (`vercel.json:6-11`) devuelve 200 con el mismo HTML para todas las rutas, así que Google podría indexar `/admin` o `/inicio` mostrando el login. La cabecera es lo que garantiza el noindex; robots.txt solo evita el rastreo.
  - Hecho cuando: `curl -I <url>/inicio` lleva la cabecera y `curl -I <url>/` no la lleva.

- [ ] **Ruta comodín "no encontrada"**
  - Qué: `<Route path="*">` con una página propia (textos en `es.json`/`en.json`) que incluya `<meta name="robots" content="noindex">`, nativo de React 19.
  - Dónde: `src/App.tsx:33-98`.
  - Por qué: hoy hay soft 404, y al usuario le sale una pantalla en blanco.
  - Hecho cuando: `/no-existe` muestra el aviso con un enlace a la portada.

- [ ] **Title y description por página pública**
  - Qué: usar las etiquetas `<title>` y `<meta name="description">` dentro del componente, que React 19 sube solo al `<head>`. No hace falta `react-helmet`. Claves nuevas `seo.<pagina>.titulo/descripcion` en los dos JSON de idioma (RNF-10).
  - Dónde: `Landing`, `HelpPage`, `PrivacyPolicyPage`, `LoginForm` y `RegisterForm`.
  - Por qué: hoy todas las pestañas y resultados dicen "MyLifeMirror". Ojo: solo lo verá Google, que ejecuta JS; las vistas previas al compartir seguirán usando `index.html`.
  - Hecho cuando: cada ruta pública tiene un título distinto en la pestaña.

- [ ] **`h1` descriptivo en la portada**
  - Qué: cambiar `landing.titulo` ("MyLifeMirror") por una frase con intención, por ejemplo "Evalúa tu vida por áreas y mejora lo que tú elijas", y dejar la marca en otro sitio.
  - Dónde: `src/pages/Landing.tsx:51-53`, `es.json:33`.
  - Hecho cuando: el `h1` contiene "evaluar/áreas de la vida". La frase final la decide el autor.

- [ ] **Search Console**
  - Qué: verificar el sitio con un archivo HTML en `public/` (un dominio `.vercel.app` no admite DNS; no toca la CSP) y enviar el sitemap.
  - Hecho cuando: la propiedad está verificada y el sitemap enviado.

### 2.2 Medio plazo

- [ ] **Cargar cada pantalla protegida por separado**
  - Qué: `React.lazy` + `Suspense` (con `PageLoader` como fallback) para todo lo que hay tras sesión y para `/admin`.
  - Dónde: `src/App.tsx:9-21`.
  - Por qué: la portada descarga 687 KB (gzip) de JS que no usa. Es lo que más mejoraría LCP e INP en móvil. Ya está en el TODO (`docs/TODO.md:58`).
  - Hecho cuando: el JS inicial de `/` baja de 250 KB gzip y Lighthouse móvil da LCP < 2,5 s.

- [ ] **Traducciones del idioma inactivo bajo demanda**
  - Qué: hoy `es.json` y `en.json` (≈480 KB sin comprimir) van dentro del bundle (`src/shared/ui/i18n/index.ts:11-12`). Opciones: cargar solo el idioma activo, o separar los textos por namespace (las páginas de categoría son la mayor parte).
  - Por qué: más peso de JS en la portada.
  - Choca con: ADR-09 lo evitó a propósito ("sin backend HTTP"). Ver el apartado 4.

- [ ] **Imagen principal (LCP) de la portada descubrible**
  - Qué: hoy es un `background-image` en CSS-in-JS (`src/shared/ui/components/FixedBackdrop.tsx:25`), que el navegador no ve hasta ejecutar todo el JS. Opciones: `<link rel="preload" as="image" imagesrcset>` para `portada-a`, o pasar a `<img fetchpriority="high">` con `object-fit`.
  - Hecho cuando: Lighthouse no marca "LCP request discovery".

- [x] **Prerender en el build de las páginas públicas** (25 dic. 2026, ver «Estado»)
  - Qué: generar HTML con contenido para `/`, `/ayuda`, `/politica-privacidad` y, más adelante, las guías de categoría.
  - Por qué: los asistentes de IA (GEO) y las vistas previas al compartir no ejecutan JS. Además, el title y los metadatos de cada página quedan en el HTML.
  - Choca con: posible dependencia nueva (apartado 4).
  - Hecho cuando: `curl <url>/ayuda` devuelve el texto de la página.

- [ ] **Página "Sobre el proyecto"**
  - Qué: autor, para qué sirve y para qué no (no es un diagnóstico), cómo se usa la IA, privacidad y fuentes.
  - Por qué: la credibilidad (E-E-A-T) que se exige en YMYL, y una fuente clara para GEO.
  - Choca con: es contenido nuevo; tiene que aprobarlo el autor.

- [ ] **Accesibilidad que también cuenta para SEO**
  - Qué: la auditoría ya pedida en `docs/TODO.md:34` (Lighthouse y lector de pantalla): enlaces con texto descriptivo, `alt` y jerarquía de encabezados en las páginas públicas.

### 2.3 Estrategia de contenido

Las tres cosas son alcance nuevo y se proponen, no se escriben.

- [ ] **Guías públicas por categoría** (apartado 3): la palanca principal.
- [ ] **Rueda de la vida pública, sin cuenta**
  - Qué: puntuar las categorías y ver el gráfico solo en el navegador, sin guardar nada ni llamar a la API, con la invitación a crear cuenta para hacer seguimiento.
  - Por qué: es la intención de búsqueda con más demanda ("rueda de la vida test online gratis", "autoevaluación áreas de la vida sin registro"). La competencia es alta, pero en español es menor que en inglés.
  - Condiciones: RES-09 (nada de detección de riesgo), RN-04 (sin presión) y el aviso de que no es un diagnóstico.
- [ ] **Palabras clave long tail** que ya cubre el catálogo:
  - ideas de voluntariado desde casa;
  - cómo reducir la huella de carbono en casa;
  - planes en familia;
  - cómo elegir una ONG;
  - qué no compartir con una IA;
  - caminos para formarte siendo adulto (acceso para mayores de 25/40/45, FP, oposiciones);
  - cómo empezar a hacer deporte a los 40.

  Competencia media en casi todas; alta en salud y en vida social.

---

## 3. Landings públicas de categorías (mejora futura)

**Principio:** una página pública de guía, **separada** de la página privada. No hay que mostrar u ocultar bloques en `CategoryPage.tsx` según haya sesión o no: sería fácil que se colara un dato privado o un estado de la caché de TanStack Query entre las dos versiones.

### 3.1 Qué es general y qué es privado en `CategoryPage.tsx`

**Se puede publicar.** Sale del catálogo, de las traducciones o de lo que configura administración; no hay ningún dato de usuario:

| Bloque | Dónde | Nota |
|---|---|---|
| Nombre, descripción e imagen de cabecera | `CategoryPage.tsx:180-203` (`CATEGORY_HEROES`, `label.description`) | Mantener el aviso "Imagen generada con IA" y el de marcas (`:330-339`). |
| Vídeo o imagen a todo lo ancho, con su frase | `:258` (`MediaBanner`) | Viene de Supabase Storage (bucket público `landing`), que la CSP ya permite. |
| Vídeos y podcasts curados | `:318`, `:322` (`VideosSection`) | Ya cargan con un clic: miniatura de `i.ytimg.com` y luego iframe de `youtube-nocookie.com`. Los dos están ya en la CSP (`vercel.json:18`). |
| "Para explorar" | `:321` (`ExploreSection`, `exploreTopics.json`) | Informa, no recomienda. Conservar los avisos (reiki, constelaciones, criptomonedas). |
| Bloques informativos | `:260-270, 279-290, 293-306` y otros | Familia: formas, momentos del año, mascotas. Voluntariado: dónde buscar, antes de ayudar, elegir ONG, donar, "Lo que te puede afectar". Tecnología: lo que nunca le das a una IA, cómo usa la IA la app, pantallas, casa conectada, robótica. Salud: lo básico y quién te puede ayudar. |
| Ideas del catálogo ("Una idea para…") | dentro de `PlansSection` (`:252-255`) | Solo el texto de las ideas, con todas las de cada audiencia. Sin "Apuntar en el calendario" ni el filtro de "lo que te cuesta". |
| Catálogos con filtros | Instrumentos, deportes, aficiones, actividades de Aventura, sugerencias de formación | Solo los filtros genéricos, sin ordenar por perfil, edad ni profesión. Los botones que guardan ("Lo he hecho", "Me gusta", "Apuntar como reto") se cambian por "Crea tu cuenta para guardarlo". |
| Calculadora "Si invierto" | `:315` (`CalculatorSection`) | Solo el cálculo local. "Si dejo de pagar" lee la tabla de gastos, así que en público solo con una cantidad escrita a mano. |
| Canción de la cabecera | `:205-209` (`HeroSong`) | Opcional; solo al pulsar. No ofrecer en público "poner un archivo propio" (IndexedDB). |

**Nunca se publica.** Depende de la persona, de sus datos o de los de otros:

| Bloque | Dónde |
|---|---|
| Tu nota y tus experiencias | `:211-212`, `LatestScore` y `DiaryEntries` (`:345-435`) |
| Tu evolución | `:252` (`EvolutionSection`) |
| Tus próximos planes y apuntar ideas | `PlansSection` (`:253`) |
| Viajes, hitos y retos superados | `:217-221`, `:245-249` |
| Tu dinero | `:224` (`MoneySection`) |
| Respuestas que reordenan la página | Tu situación (Pareja, `:226`), Tu familia y fechas importantes (`:228-229`), Cómo quieres ayudar (`:231`), Tus hábitos (Salud, `:233`), Tus retos (`:235`), Tu punto de partida (Deporte, dentro de `SportFinderSection`, `:237`) |
| Tu huella, tu casa y tu coche (guardados) | `:280-281` |
| Ritual para dormir (guardado) | `:293` |
| Contactos | `:299-302` |
| Momentos de calma | `:306-310` |
| Medita ahora (si apunta "hecho hoy") | `:320` |
| Lo que te ayuda y lo que te cuesta, sitios y planes favoritos | `:319` (`HelpSection`/`PlacesAndPlans`) |
| De la comunidad | `:323-327` (`CommunitySection`). Es texto de **otras personas**: no va a público aunque esté filtrado. |
| "La IA en tu trabajo" según tu profesión | dentro de `AiForYouSection` (`:240`). En público, solo la versión general. |

Los componentes "mixtos" (catálogo con botón de guardar o con orden por perfil) hay que revisarlos uno a uno antes de reutilizarlos. **No se ha comprobado en este análisis** qué hooks de consulta montan por dentro: más de uno podría llamar a la API con sesión.

### 3.2 Tareas

- [ ] **Historia resumida** dentro de `docs/user-stories/RF-49-paginas-completas.md` (una sola historia para todas las categorías, según la norma del proyecto): qué es público, la lista de bloques y unos pocos Given/When/Then. Por ejemplo: "Given sin sesión, When abro `/guias/vida-social`, Then no se hace ninguna petición a `/api/` con sesión y no hay ningún bloque de la tabla privada". Tiene que aprobarla el autor.

- [ ] **Ruta pública separada**
  - Qué: `/guias/:slug` con slugs legibles en español (`vida-social`, `economia`, `voluntariado`…), traducidos desde la clave estable (`vidaSocial`) con una lista `as const` junto a `CATEGORY_PAGES` (`src/modules/categories/ui/categoryPages.ts`).
  - Componente: uno nuevo, `PublicCategoryGuide` en `categories/ui/guide/`, montado en `PublicLayout`. No reutiliza `CategoryPage` entero.
  - La privada `/categorias/:key` se queda como está, con `noindex` (tarea 2.1) y un enlace "Ver la guía".
  - Hecho cuando: las dos rutas existen y la pública se ve sin cookie de sesión.

- [ ] **Publicar solo las páginas completas**
  - Qué: partir de `COMPLETE_PAGES` (`src/modules/categories/ui/completePages.ts`). Hoy no entran **Salud** (fase 2 pendiente, migración 0056 sin ejecutar) ni **Trabajo** (contenido por decidir).
  - Hecho cuando: las categorías no publicadas dan 404 o no existen en el sitemap.

- [ ] **Datos públicos sin usar una función serverless nueva**
  - Qué: hoy **todas** las acciones de `api/categories/[action].ts` usan `sessionHandler`, también `translations`, `landing` y `videos`. Hay que añadir una acción pública (por ejemplo `guide`) al mismo router con `publicHandler`, con su tope en `authLimits.ts` y caché pública corta.
  - Mejor aún: que la guía salga del bundle o del prerender (textos en `es.json`, catálogo JSON) y solo pida a la API el vídeo, la frase y la lista de vídeos de administración (ADM-04/ADM-05).
  - Por qué: el límite de 12 funciones está alcanzado (AGENTS.md).
  - Hecho cuando: `npm run check:api` pasa y la respuesta pública no incluye ningún campo por usuario.

- [ ] **Consultas propias para la guía**
  - Qué: claves de TanStack Query separadas (por ejemplo `["guide", key]` en `queries.ts`) y nunca `useCategories`, `useLatestScores` ni `useExperiences`, que necesitan sesión.
  - Hecho cuando: un test de la guía sin sesión comprueba que no se llama a esos endpoints. Es el único test importante: es un permiso y son datos sensibles.

- [ ] **Metadatos por categoría**
  - Qué: claves `seo.guias.<clave>.titulo/descripcion` en `es.json`/`en.json`, `<link rel="canonical">` a `/guias/<slug>`, y JSON-LD `Article` (o `WebPage`) + `BreadcrumbList` (Inicio → Guías → Categoría). Fecha de revisión visible, sobre todo en "Lo que te puede afectar" de Voluntariado, que el TODO pide revisar cada pocos meses.
  - Hecho cuando: cada guía tiene un title único y pasa la Prueba de resultados enriquecidos.

- [x] **Prerender de las guías** (25 dic. 2026, con las categorías en `/categorias/:clave`)
  - Qué: generar HTML con contenido de cada guía en el build (12 páginas como mucho).
  - Por qué: sin prerender, Google acaba indexando tarde y mal, y los asistentes de IA no las leen (GEO).
  - Choca con: posible dependencia nueva (apartado 4).
  - Hecho cuando: `curl <url>/guias/voluntariado` devuelve el texto de los bloques.

- [ ] **Enlazado interno**
  - Qué:
    - un índice público `/guias` con las tarjetas de categoría;
    - enlaces desde la portada (debajo de "Cómo funciona", `src/pages/Landing.tsx:82-85`) y desde el pie (`HelpFooter`);
    - entre guías relacionadas (por ejemplo, los planes compartidos `alsoIn` de Familia);
    - y en cada guía, "Crea tu cuenta para guardar tus planes" hacia `/registro`.
  - Por qué: hoy la portada no enlaza a ningún contenido indexable, y los enlaces entre páginas de categoría están tras login (`docs/TODO.md:34`).
  - Hecho cuando: ninguna guía está huérfana (todas se alcanzan desde `/`).

- [ ] **Sitemap y robots**
  - Qué: añadir `/guias` y cada `/guias/<slug>` al sitemap, y cambiar `Disallow: /categorias` solo si fuera necesario (la privada sigue con `noindex`).

- [ ] **Medios pesados**
  - Qué: los vídeos de categoría pesan unos 2 MB cada uno (`src/assets/categories/*.mp4`) y las canciones hasta 4 MB (`src/assets/audio`). En público, el vídeo con `preload="none"` o un póster, y la canción solo al pulsar (ya es así). Comprobar con Lighthouse que el banner no sea el LCP.
  - Hecho cuando: LCP < 2,5 s y CLS < 0,1 en móvil en una guía.

- [ ] **Avisos YMYL en las guías sensibles**
  - Qué: Espiritualidad, Pareja y, cuando se publique, Salud llevan visibles los avisos que ya tienen ("no sustituye a un profesional", sin consejo médico ni financiero) y un enlace a `/ayuda`.
  - Hecho cuando: el autor (y el profesional de la Fase 3) lo ha revisado. Ver la tarea pendiente "Revisar las cinco ideas de Salud" del TODO.

---

## 4. Tareas por revisar (decisiones del autor)

- [ ] **CSP**
  - Las guías no necesitan ampliarla si usan solo lo que ya hay: YouTube nocookie, `i.ytimg.com` y Supabase Storage (`vercel.json:18`).
  - Sí habría que ampliarla para: Google Analytics u otro script de medición, fuentes externas, imágenes de otro dominio o un widget para compartir. **Alternativa sin cambios en la CSP:** Vercel Web Analytics (script del mismo origen, `/_vercel/insights`).
  - La tarea 3 del TODO (imágenes de categoría nuevas en Storage) ya prevé ampliarla. Hacerlo en un único cambio.

- [ ] **Idiomas (ADR-09)**
  - Hoy el inglés depende de localStorage y no tiene URL propia, así que Google solo verá español y no se puede usar `hreflang`.
  - Propuesta: posicionar solo en español. Rutas `/en/guides/...` con `hreflang` serían un cambio de ADR-09: no es detección automática, pero sí una estrategia de URL nueva.

- [ ] **Traducciones bajo demanda**: también cambia ADR-09 ("recursos en el bundle"). Valorar si compensa frente a solo cargar las pantallas por separado.

- [x] **Prerender con dependencia nueva** (resuelto sin dependencia: un script propio que escribe el HTML desde los mismos textos, sin navegador)
  - Opciones:
    - un script propio con Playwright, que ya es dependencia de desarrollo, que recorra las rutas públicas tras `vite build` y guarde el HTML;
    - o un plugin de prerender.
  - Un plugin nuevo pasa por `npm run audit` y por la decisión del autor. Comprobar que `vercel.json:6-11` sirve el `.html` generado antes del rewrite a `index.html`.
  - Pasar a SSR o a otro framework queda fuera de proporción para este proyecto.

- [ ] **Alcance nuevo**: las guías públicas, la rueda de la vida sin cuenta y "Sobre el proyecto" son RF nuevos. Hay que proponerlos y confirmarlos antes de escribirlos en `docs/` (AGENTS.md, Prohibiciones).

- [ ] **RES-09 / RN-04 / RD-09** en la rueda pública: nada de interpretar puntuaciones bajas como riesgo, sin colores de aviso ni rachas, y sin texto de IA libre. Si se ofreciera la "idea con IA" en público, gastaría saldo de la API sin sesión: no recomendado.

- [ ] **E-E-A-T en YMYL**: autor visible, fecha de revisión, fuentes en los bloques informativos (Salud, Finanzas, Voluntariado) y el contraste con un profesional (Fase 3) antes de publicar Salud y Pareja.

- [ ] **Dominio propio**: con `*.vercel.app`, la autoridad que se gane no se puede llevar a otro sitio. Si se apuesta por las guías, conviene decidir el dominio **antes** de publicarlas (luego obliga a redirecciones 301). Tiene coste y entra en "Al final del proyecto: pagos y uso comercial".

- [ ] **Pareja (intimidad) y Espiritualidad en público**: aunque el contenido sea general, decidir si se publican o si esas guías van con `noindex`. Son categorías sensibles (RGPD, art. 9), y un buscador las asociaría a la marca.

- [ ] **`CURRENT_POLICY_VERSION`**: si las guías públicas añaden medición o cualquier tratamiento nuevo, la política de privacidad tiene que reflejarlo en el mismo despliegue (ya pendiente para la 2.0.0).

---

## 5. Fuera de alcance o descartado

- Indexar cualquier pantalla con datos de usuario: notas, diario, agenda, Tu dinero, salud, pareja, contactos, comunidad.
- Mostrar u ocultar bloques en `CategoryPage.tsx` según haya sesión, en lugar de una página de guía separada.
- Detectar el idioma del navegador para servir el inglés (ADR-09).
- Migrar a Next.js o Astro solo por el SEO.
- Generar contenido de las guías con un LLM fuera del catálogo curado (RD-09).
- Analítica de terceros con cookies (GA, píxeles) sin decisión expresa ni banner de consentimiento.
- Construir enlaces externos (link building) o comprar enlaces.
- Competir por "rueda de la vida" en inglés ("wheel of life"): competencia alta y sin rutas por idioma.

---

**Fuentes consultadas:** [Noomii – Wheel of Life](https://wheeloflife.noomii.com/), [LifeWheel](https://lifewheel.us/wheel-of-life-assessment/), [Hotmart – Rueda de la vida](https://www.hotmart.com/es/blog/rueda-de-la-vida), [Positive Psychology – Rueda de la vida](https://www.positivepsychology.com/es/wheel-of-life-coaching/), [Psicología y Mente – Rueda de vida](https://psicologiaymente.com/psicologia/rueda-de-vida), [Mayo Clinic – Amistades](https://www.mayoclinic.org/es/healthy-lifestyle/adult-health/in-depth/friendships/art-20044860), [HelpGuide – Cómo hacer buenos amigos](https://www.helpguide.org/es/amor-y-amistad/como-hacer-buenos-amigos).
