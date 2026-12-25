# Revisión de diseño

> Generado el 24 dic. 2026 sobre la rama `perf/lazy-routes` (v1.5.0). No cambia código ni [design.md](design.md).
>
> **Estado (25 dic. 2026):** aplicados los arreglos #1, #2, #3, #5, #6, #8, #13, #15, #19 y #20, los tokens de color, anchos y movimiento, botones planos y sin mayúsculas (salvo los de enviar), esquinas rectas en toda la app (el autor eligió 0 px; se descarta la escala de radios de abajo) y la fuente: **Titillium Web**, elegida por el autor tras ver las dos en la app (sin `FONT_CHOICE`: queda una sola en `fonts.ts`; sin `preload` por ahora, con el respaldo de métricas basta para que no salte), y la escala tipográfica con la jerarquía fija (sin la variante `quote` ni h4-h6 nuevos: se quedan como en MUI). Las reglas vigentes están en [design.md](design.md); lo demás de este informe sigue siendo una propuesta.

Origen de cada dato, como en [animations.md](animations.md):

- **[Medido]**: capturas con Playwright (Chromium) en 375 × 812, 768 × 1024 y 1280 × 800, con la app completa en local (`dev:local`, Supabase en Docker, cuentas `demo@` y `admin@`) y «reducir movimiento» activado. Contrastes calculados con la fórmula de WCAG 2.x (la misma de `tests/shared/ui/theme.test.ts`). Métricas de fuentes leídas de los archivos de Fontsource 5.3.1.
- **[Leído]**: en el código o en la documentación oficial.
- **Por confirmar**: sin comprobar.

## Resumen

La base está sana: tema único con `PALETTE`, capas CSS sin `!important`, mobile-first casi en todas partes, contrastes vigilados por test, `PageLoader` y reserva de sitio contra el CLS. Lo que falla es lo que el tema no decide todavía: **no hay fuente** (cada sistema operativo pone la suya), **no hay escala tipográfica ni de radios** (cada página elige `h3`/`h4`/`h5` para su título y 0, 8 o 12 px para sus esquinas), los grises y anchos se repiten a mano, y el acento se usa como color de texto sobre el fondo de página, donde no llega a AA. Además hay dos fallos de maquetación medidos: la cabecera se sale de la pantalla entre 600 y 899 px, y el paso a paso de la entrevista desborda en 375 px.

Las 5 mejoras de más impacto:

1. **Cabecera entre 600 y 899 px**: pasar al menú de móvil hasta `md` (la campana queda fuera de la pantalla en tablet).
2. **Fuente propia e intercambiable** (`FONT_CHOICE` en un solo sitio), alojada en el proyecto, con respaldo de métricas ajustadas.
3. **Tokens de texto del acento**: un tono 700 (`#37636B`, 5,9:1 sobre el fondo) para enlaces y botones de contorno; el 600 actual (`ACCENT`) sigue para rellenos.
4. **Escala tipográfica fluida y jerarquía fija** (h1 de página, h2 de bloque) definida en el tema, con botones en minúscula normal y sin sombra.
5. **Foco visible y áreas táctiles** desde el tema: anillo de 2 px en todo `ButtonBase` y 44 px mínimos en pantallas táctiles.

## Auditoría por breakpoint

Breakpoints reales: los de MUI por defecto (`sm` 600, `md` 900, `lg` 1200); `theme.ts` no los cambia [Leído].

| # | Página | Ancho | Problema | Archivo:línea | Gravedad | Solución |
|---|---|---|---|---|---|---|
| 1 | Todas las protegidas | 768 (600-899) | La cabecera de escritorio no cabe: su borde derecho llega a 835 px y la campana de avisos queda fuera de la pantalla, también con el nombre corto «Cuenta de prueba» [Medido] | `shared/ui/components/Header.tsx:85` (corte en `sm`), `:192-219` | Alto | Cambiar el corte a `theme.breakpoints.down("md")`; o, entre `sm` y `md`, enseñar solo el avatar sin el nombre |
| 2 | Entrevista (primera vez) | 375 | El `Stepper` desborda 13 px y la página entera se desplaza en horizontal [Medido, cuenta sin entrevista] | `assessments/ui/interview/InterviewSteps.tsx:21` | Alto | En `xs`, `alternativeLabel` (etiqueta debajo del número) o solo la etiqueta del paso activo |
| 3 | Páginas de categoría, Mi perfil | Todos | Texto en acento sobre el fondo de página: `ACCENT` sobre `#F3F1F4` da **4,14:1** (< 4,5). Afecta a enlaces `color="secondary"` y botones `outlined` del acento que no están dentro de una tarjeta blanca [Medido] | `categories/ui/landing/ChoiceFeedback.tsx:37`, `technology/ui/AiHelpLink.tsx:23`, `health/ui/WellbeingSections.tsx:52`, `agenda/ui/favorites/PlacesAndPlans.tsx:85`, `CalmMoments.tsx:127`, `ContactsSection.tsx:181`, `health/ui/DaysWithoutSection.tsx:54` | Alto | Token `accent.text` = tono 700 `#37636B` (5,92:1 sobre el fondo, 6,65:1 sobre blanco) para texto y contornos; añadir el caso al test de contraste |
| 4 | Todas | Todos | No hay fuente definida: `index.css` dice `system-ui`, pero `CssBaseline` aplica la de MUI (`Roboto, Helvetica, Arial`) y Roboto no se carga. Se ve Helvetica en Mac, Arial en Windows y Roboto en Android [Leído; captura de Mac con Helvetica] | `src/index.css:6`, `shared/ui/theme.ts:54` (sin `typography`) | Alto | Apartado «Tipografía» |
| 5 | Entrevista | 1280 | El foco de teclado en la lista de progreso es invisible: al enfocar se pinta `background.default`, el mismo fondo que ya tiene el acordeón [Leído] | `assessments/ui/interview/InterviewProgress.tsx:61` (fondo en `:44`) | Alto | Anillo de foco global (apartado «Propuestas», 5.4) y quitar ese `bgcolor` del `:focus-visible` |
| 6 | Todas | Todos | El foco depende de la onda de MUI (un fondo pálido), sin contorno. Sobre los botones rellenos de acento casi no se ve [Leído] | `shared/ui/theme.ts:63-85` (sin `MuiButtonBase`) | Medio | `outline` de 2 px en `.Mui-focusVisible` desde el tema |
| 7 | Varias | 375 | ~30 `IconButton size="small"` miden 34 × 34 px. Cumplen WCAG 2.2 AA (24 px), no los 44 px de la guía [Leído y medido] | p. ej. `learning/ui/GoalList.tsx:37-44`, `finances/ui/EntryList.tsx:54-57`, `agenda/ui/CalendarPage.tsx:93,99,210`, `recommendations/ui/RecommendationButton.tsx:393,396`, `shared/ui/components/AudioPlayer.tsx:96,121` | Medio | Mínimo de 44 px solo con puntero táctil (`@media (pointer: coarse)`), desde el tema |
| 8 | Todas | Todos | «¿Necesitas ayuda ahora?» (líneas de ayuda, RF-30) es un `caption` gris de 12 px y 146 × 20 px de área [Medido] | `shared/ui/components/HelpLink.tsx:14,25` | Medio | `body2`, `minHeight: 44`, `display: inline-flex`; es la salida de emergencia de la app |
| 9 | Todas | Todos | Jerarquía sin regla: el h1 de página usa `h5` (13 pantallas), `h4` (5) o `h3` (portada); los h2, `h6` (25) o `subtitle1` (25) [Leído] | p. ej. `panel/ui/home/Dashboard.tsx:65` (h5), `wellbeing/ui/HelpPage.tsx:25` (h4), `panel/ui/home/SavedIdeas.tsx:40` (h2 = subtitle1), `landing/LandingSection.tsx:18` (h2 = h6) | Medio | Variantes con nombre propio en el tema (`pageTitle`, `sectionTitle`) o, sin variantes nuevas, la regla h1 → `h4`, h2 → `h6`, h3 → `subtitle1` |
| 10 | Inicio, Categoría | Todos | Mayúsculas mezcladas: los botones salen en mayúsculas (por defecto de MUI) y 22 sitios lo quitan a mano. En Inicio conviven «CALENDARIO» y «6 meses»; en Familia, «LLAMAR A ANAR (MENORES): 900 20 20 10» parte en dos líneas [Medido] | `Header.tsx:206`, `admin/ui/AdminPage.tsx:48`, `RecommendationButton.tsx:318`… | Medio | `typography.button.textTransform: "none"` en el tema y quitar los 22 `textTransform: "none"` |
| 11 | Inicio | Todos | Botones rellenos con la sombra de MUI («Empezar mi entrevista», «Actualizar mis respuestas») en una app de bloques planos con borde [Medido] | `panel/ui/home/FirstTimeWelcome.tsx:24`, `Dashboard.tsx` | Medio | `MuiButton.defaultProps.disableElevation: true` |
| 12 | Inicio, Categoría | Todos | Esquinas mezcladas: 0 px en los bloques de Inicio y la cabecera de categoría (20 sitios), 8 px en `InfoCard` (25), 12 px en la portada y 999 en pastillas, sin regla escrita [Leído] | `panel/ui/home/*.tsx` (p. ej. `IdeasSummary.tsx:31`), `landing/CategoryHeader.tsx:24`, `landing/InfoCards.tsx:20`, `pages/Landing.tsx:139` | Medio | Escala de radios (apartado 4) y decidir: o todo cuadrado (como la cabecera) o todo a 8 px |
| 13 | Categoría | 1280 | «Imagen generada con IA» con `opacity: 0.75` sobre la imagen: en Aventura, en su zona más clara, unos 2,3:1 [Medido, aproximado: percentil 95 del fondo] | `landing/CategoryHeader.tsx:60` | Medio | Quitar la opacidad y darle la misma pastilla oscura que «← Categorías» (`alpha(richBlack, .55)`) |
| 14 | Cabecera | Todos | Al compactarse se anima `font-size` y `min-height` (recalcula la página) y los botones bajan a 12 px [Leído] | `Header.tsx:152,155,157` | Medio | Ya en [animations.md](animations.md) 2.5. Con la escala nueva, mínimo 13 px (`0.8125rem`) y animar `transform: scale()` del logo |
| 15 | Todas | Todos | `motion.reducedMotion` no está en el tema: MUI anima igual con «reducir movimiento» [Leído] | `shared/ui/theme.ts:54,93` | Medio | Ya en animations.md 2.2: `motion: { reducedMotion: "system" }` en los dos temas |
| 16 | Inicio | 375 | Los ejes de los gráficos van a 10-11 px [Leído; se ve en la captura] | `shared/ui/charts/TimeLineChart/timeLineChartOption.ts:50,61`, `RadarChart/radarChartOption.ts:37`, `BarChart/barChartOption.ts:53` | Bajo | 12 px mínimo, desde un token `CHART_FONT` |
| 17 | Inicio | 1280 | «Tu equilibrio» ocupa 1.060 px de ancho para un radar de unos 180 px: mucho hueco sin función [Medido] | `assessments/ui/balance/BalanceCard.tsx:44` | Bajo | Rejilla bento (propuesta 5.1) |
| 18 | Login | Todos | «¿Olvidaste tu contraseña?» 167 × 16 px; la miga «Inicio» 38 × 18 px [Medido] | `accounts/ui/LoginForm.tsx`, `shared/ui/components/Breadcrumbs.tsx:28` | Bajo | `py: 1` y `display: inline-block` en los enlaces sueltos (no en los que van dentro de una frase) |
| 19 | Portada | 375 | Los botones ES/EN miden unos 28 px de alto [Leído: `px 0.75`, `py 0.25`] | `shared/ui/components/LanguageSwitcher.tsx:36` | Bajo | `minWidth: 44, minHeight: 44` con el mismo aspecto |
| 20 | Categoría | 375-1280 | El texto del banner va en peso 300 sobre un vídeo; con Jost 300 sería aún más fino [Leído] | `landing/MediaBanner.tsx:70` | Bajo | Peso 400 |
| 21 | Administración | 375 | La tabla de usuarios mide 701 px; se desplaza dentro de su contenedor, la página no [Medido] | `admin/ui/AdminUsers.tsx` | Bajo | Aceptable en administración; en móvil, lista de tarjetas si se usa a menudo |

Lo que está bien y conviene no tocar: ninguna página desborda en 375 salvo la #2 [Medido]; el CLS de `PageLoader` y del pie; las cabeceras de categoría, cuyo velo deja el título y la descripción por encima de 4,8:1 incluso en la zona más clara de las cuatro imágenes medidas (Familia, Salud, Aventura, Trabajo); la portada, cuyos botones y descripción superan 5,8:1 de mediana (la línea de luz central baja la descripción a 3,1:1 en sus píxeles más claros: vigilarlo si cambia la imagen).

### Script de capturas

Para repetir la auditoría. Guardarlo fuera de `e2e/` (no es un test), por ejemplo en `scripts/design-screens.mjs`, con `npm run dev:local` abierto:

```js
// node scripts/design-screens.mjs <carpeta>   (con `npm run dev:local` en marcha)
import fs from "node:fs";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:5175";
const OUT = process.argv[2] ?? "screens";
const WIDTHS = [375, 768, 1280];
const PUBLIC = ["/", "/login", "/registro", "/politica-privacidad"];
const PRIVATE = ["/inicio", "/categorias", "/categorias/salud", "/categorias/familia", "/categorias/aventura", "/perfil", "/perfil/entrevista", "/perfil/resultados", "/perfil/calendario", "/perfil/datos", "/ayuda"];

// Lo que se sale por la derecha y los elementos pulsables de menos de 44 px.
const audit = () => {
  const vw = document.documentElement.clientWidth;
  const over = [...document.querySelectorAll("body *")]
    .filter((el) => el.getBoundingClientRect().right > vw + 1)
    .slice(0, 5).map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].slice(0, 2).join(".")}`);
  const small = [...document.querySelectorAll("button, a[href], [role=button], [role=switch]")]
    .map((el) => [el, el.getBoundingClientRect()])
    .filter(([, r]) => r.width > 0 && (r.width < 44 || r.height < 44))
    .map(([el, r]) => `${Math.round(r.width)}x${Math.round(r.height)} ${el.getAttribute("aria-label") ?? el.textContent?.trim().slice(0, 30)}`);
  return { pageOverflow: document.documentElement.scrollWidth > vw, over, small };
};

fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const report = {};
for (const width of WIDTHS) {
  const context = await browser.newContext({ viewport: { width, height: width === 375 ? 812 : 1024 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  const shoot = async (path) => {
    await page.goto(BASE + path, { waitUntil: "networkidle" });
    const name = `${width}${path.replaceAll("/", "_") || "_portada"}`;
    await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
    report[name] = await page.evaluate(audit);
  };
  for (const path of PUBLIC) await shoot(path);
  await page.goto(`${BASE}/login`);
  await page.getByLabel(/email/i).fill("demo@example.com");
  await page.getByLabel(/contraseña/i).fill("Faro-Verde-Marea-83"); // la de scripts/local-accounts.mjs
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await page.waitForURL(/inicio/);
  for (const path of PRIVATE) await shoot(path);
  await context.close();
}
await browser.close();
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 1));
```

Para comparar fuentes, ejecutarlo dos veces cambiando `FONT_CHOICE` (apartado de tipografía) en carpetas distintas.

## Estilos fuera del tema

| Qué | Dónde | Sustituto |
|---|---|---|
| Gris de rejilla `#DCDFE1` (×3) y del puntero `#8E9BA3` | `charts/BarChart/barChartOption.ts:22`, `RadarChart/radarChartOption.ts:21`, `TimeLineChart/timeLineChartOption.ts:21,67`; también `interview/CategorySelection.tsx:25` | `NEUTRAL[200]` y `NEUTRAL[500]` |
| Grises inventados casi iguales: `#D5DBDF`, `#DCE3E7`, `#EDF0F2`, `#E3E9ED`, `#F8F7F9` | `interview/Bubble.tsx:40,42`, `QuestionsBar.tsx:65,66`, `CategoryPicker.tsx:48,49,85`, `CategorySelection.tsx:26` | `divider`, `NEUTRAL[100]`, `NEUTRAL[200]`, `PALE_TINT` |
| `PENDING_COLORS` copia a mano `PALE_TINT`, `richBlack` y `loblolly` | `interview/pendingColors.ts:5` | Importar de `PALETTE` |
| `TODAY_COLORS` repite `SCORE_BAND_COLORS.mediumLow` | `agenda/ui/CalendarPage.tsx:31` / `assessments/ui/scoreBand.ts:27` | Un token semántico `warning` con sus variantes (apartado de color) |
| Estados de la entrevista `#E8B54D`, `#183140`, `#72828C` | `interview/InterviewProgress.tsx:22` (el comentario aún dice «lila» y «verde») | `semantic.unsaved.main`, `ACCENT_SCALE[900]`, `NEUTRAL[500]` |
| Amarillo de las ideas en dos versiones: `#FFF6D6/#6B4E00/#F1D98A/#FDEFBE` y `#FFFBEB/#F1D98A` | `recommendations/ui/RecommendationButton.tsx:38`, `panel/ui/home/IdeasSummary.tsx:31`, `interview/ExperienceJournal.tsx:209` (`#FFF8E5`) | `semantic.idea` (mismo color, un solo sitio) |
| `rgba(107, 158, 168, …)` = Country Blue con alfa | `AudioPlayer.tsx:17`, `pages/PresentationAudio.tsx:68`, `pages/Landing.tsx:72` | `alpha(PALETTE.countryBlue, x)` |
| `#0E2523` (papel de la cabecera) y bordes `rgba(243, 241, 244, .28)` repetidos en 3 botones | `pages/Landing.tsx:64,69,72` | `headerTheme.palette.background.paper` y una constante `ON_IMAGE_BUTTON_SX`, o mejor una variante `MuiButton` `onImage` |
| `rgba(242, 242, 242, .28)` (no es `antiFlash`) | `Header.tsx:52` | `alpha(PALETTE.antiFlash, 0.28)` |
| Blancos translúcidos `rgba(255,255,255,.6/.7/.93/.95)` | `InterviewPage.tsx:740`, `ExpandToggle.tsx:35,36`, `ExperienceJournal.tsx:362`, `Landing.tsx:138` | `alpha(theme.palette.background.paper, x)` |
| `#fff`, `rgba(0,0,0,.45)` en CSS | `css/skin.css:50,73,83,110` | Variables `--mlm-*` (apartado de color) |
| `maxWidth: 1100` escrito a mano (×7) | `Dashboard.tsx:63`, `AdminPage.tsx:33`, `CategoriesPage.tsx:45`, `CategoryPage.tsx:142,307`, `MediaBanner.tsx:64`, `CategoryHeader.tsx:67,93` | `LAYOUT.page` (hoy `PAGE_MAX_WIDTH`, que vive en `Breadcrumbs.tsx:8`) |
| Anchos de lectura 460/480/560/640 sueltos | `BalanceCard.tsx:44`, `FirstTimeWelcome.tsx:17`, `LoadErrorState.tsx:15`, `SituationSection.tsx:80`, `ProfileForm.tsx:128`, `DataPrivacyPage.tsx:95`, `CategoryHeader.tsx:77` | `LAYOUT.prose` (640) y `LAYOUT.narrow` (560) |
| `fontSize` a mano: 33 valores distintos (de `0.6875rem` a `4rem`) | p. ej. `CategoryHeader.tsx:68`, `Landing.tsx:144`, `PlansSection.tsx:98`, `HowItWorks.tsx:37`, `QuestionsBar.tsx:68,78`, `Bubble.tsx:12` | Variantes de la escala (apartado de tipografía) |
| Georgia para el texto de las ideas, copiada 3 veces | `RecommendationButton.tsx:419,440`, `panel/ui/home/LeisureIdeas.tsx:35` | Token `FONT_QUOTE` y variante `quote` |
| Iconos a 14/16/18 px (×15) | `ExperienceJournal.tsx:146,249,268`, `WorkSections.tsx:54,76,319`… | `fontSize="small"` (20 px) o un token `ICON.inline = "1em"` |
| `transition` con duraciones sueltas (150, 200, 400, 1400 ms) | `Header.tsx:149-157`, `AccountPage.tsx:73`, `VideosSection.tsx:85`, `TripsMap.tsx:203`, `Landing.tsx:146` | `theme.transitions.duration.*` (apartado 4) |

Bien resuelto y sin cambios: `SCORE_BAND_COLORS` (`scoreBand.ts:26-29`) ya es un token semántico con fondo, texto y borde, y todos pasan AA (5,7-5,9:1) [Medido].

## Sistema de color propuesto

### Escala del acento (Country Blue), en OKLCH

Generada con matiz 211,5° y croma de marca 0,056, con pasos de luminosidad uniformes. El 600 sale **idéntico a `ACCENT`** (`#4A7C86`); el 500 queda a un paso de `CHART_ACCENT`. Los valores van en hex en el tema (las funciones `alpha()`/`darken()` de MUI trabajan con rgb/hsl), y el OKLCH queda en el comentario como fuente de verdad. `oklch()` y `color-mix()` son Baseline desde 2023 (Chrome 111, Safari 16.4, Firefox 113) [Leído], así que también podrían ir en CSS, pero no hace falta.

| Tono | Hex | OKLCH | Sobre blanco | Sobre `antiFlash` | Uso |
|---|---|---|---|---|---|
| 50 | `#EEF9FB` | 0.975 0.012 | 1,07 | 1,05 | Fondo de «tarjeta elegida» |
| 100 | `#DEF1F5` | 0.945 0.020 | 1,17 | 1,04 | Fondo suave (= `alpha(ACCENT, .07-.08)` de hoy, ya opaco) |
| 200 | `#C4E1E7` | 0.89 0.032 | 1,38 | 1,22 | Hover de opciones sin marcar (= `alpha(ACCENT, .16)`) |
| 300 | `#A0C9D2` | 0.81 0.045 | 1,78 | 1,59 | Bordes de opciones, acento en modo oscuro |
| 400 | `#7DB0BA` | 0.725 0.056 | 2,39 | 2,13 | Decoración; Country Blue (`#6B9EA8`) sigue como color de marca aparte |
| 500 | `#6396A0` | 0.64 0.056 | 3,28 | 2,92 | Líneas de gráfico y mapa (`CHART_ACCENT` = `#5F929C`, 3,45, se mantiene) |
| **600** | **`#4A7C86`** | 0.555 0.056 | **4,65** | 4,14 | **`secondary.main`**: rellenos con texto blanco (sin cambios) |
| 700 | `#37636B` | 0.47 0.050 | 6,65 | 5,92 | **Nuevo: texto y contornos de acento** sobre fondos claros, anillo de foco |
| 800 | `#254A51` | 0.385 0.044 | 9,65 | 8,59 | Hover de botones rellenos |
| 900 | `#163338` | 0.30 0.036 | 13,42 | 11,95 | «Guardada hoy» en la entrevista (hoy `#183140`) |
| 950 | `#091E22` | 0.22 0.028 | 17,21 | 15,32 | Reserva (fondos oscuros) |

### Neutros (de la familia de Loblolly, matiz 236°)

| Token | Hex | Sobre blanco | Uso |
|---|---|---|---|
| `background.paper` | `#FFFFFF` | — | Tarjetas, paneles |
| `background.default` | `#F3F1F4` (`antiFlash`) | 1,12 | Fondo de página (sin cambios) |
| `NEUTRAL[100]` | `#ECF1F4` | 1,14 | Burbuja propia del chat, fondos de lista |
| `PALE_TINT` | `#E4EAEE` | 1,21 | Bloques que se distinguen del fondo (sin cambios) |
| `divider` / `NEUTRAL[200]` | `#DCE3E8` / `#E1E7EB` | 1,30 | Bordes de tarjeta, rejilla de gráficos |
| `NEUTRAL[300]` | `#D0D9DE` | 1,43 | Bordes de campos en reposo (decorativos) |
| `loblolly` | `#BBC9D2` | 1,69 | Mapa, «sin responder» (siempre con texto al lado) |
| `NEUTRAL[500]` | `#7B8891` | 3,64 | Iconos secundarios y bordes que deben verse (≥ 3:1) |
| `text.secondary` | `#4A5A63` | 7,16 | Texto secundario (sin cambios) |
| `text.primary` | `#00020C` (`midnight`) | 20,71 | Texto (sin cambios) |
| `text.disabled` | `rgba(0,0,0,.38)` de MUI | 2,68 | Desactivado (exento de AA); se deja |

### Semánticos: el color base no cambia, solo se nombran sus variantes

| Token | Base (sin cambios) | Fondo suave | Borde | Texto | Contraste texto/fondo |
|---|---|---|---|---|---|
| `scoreBand.low` | `#B3261E` | `#FDECEA` | `#F2B8B5` | `#B3261E` | 5,72 |
| `scoreBand.mediumLow` (también «hoy» del calendario) | `#A85300` | `#FFF1E0` | `#FFD2A1` | `#A85300` | 4,85 |
| `scoreBand.medium` | `#7A5C00` | `#FFF8DB` | `#F5E29A` | `#7A5C00` | 5,87 |
| `scoreBand.high` | `#1E6B34` | `#E6F4EA` | `#A8D5B5` | `#1E6B34` | 5,76 |
| `idea` (amarillo, UX-02) | `#F1D98A` | `#FFF6D6` (botón) / `#FFFBEB` (bloque) | `#F1D98A` | `#6B4E00` | 7,15 |
| `unsaved` (ámbar) | `#E8B54D` | `#FFF8E5` | `#E8B54D` | **nuevo `#8A5A00`** | 5,59 |
| `error` / `success` | MUI (`#D32F2F` / `#2E7D32`) | Los de `Alert` | — | Base | 4,98 / 5,13 sobre blanco |

El ámbar de «sin guardar» da 1,88:1 sobre blanco: vale como punto porque siempre va con su texto al lado (`InterviewProgress.tsx:62-70`); si alguna vez va solo, como borde o texto usar `#8A5A00`. Eso no cambia el color, añade una variante.

### Tabla de contraste de lo que se usa [Medido]

| Texto / elemento | Fondo | Ratio | AA |
|---|---|---|---|
| `midnight` | blanco / `antiFlash` | 20,71 / 18,44 | Sí |
| `text.secondary` | blanco / `antiFlash` / `PALE_TINT` | 7,16 / 6,37 / 5,90 | Sí |
| `antiFlash` (botón principal) | `richBlack` | 16,97 | Sí |
| `loblolly` (secundario de la cabecera) | `richBlack` | 11,25 | Sí |
| Blanco | `ACCENT` (600) | 4,65 | Sí |
| `ACCENT` como texto | blanco | 4,65 | Sí |
| **`ACCENT` como texto** | **`antiFlash`** | **4,14** | **No** (normal); sí en grande |
| `ACCENT` como texto | `PALE_TINT` (nota de la cabecera) | 3,83 | Solo texto grande (es `h3`: vale) |
| Acento 700 como texto | `antiFlash` / blanco / `PALE_TINT` | 5,92 / 6,65 / 5,48 | Sí |
| `midnight` | opción sin marcar (`alpha(ACCENT,.07)`) / hover (.16) | 19,03 / 16,98 | Sí |
| `CHART_ACCENT` (línea) | blanco / `antiFlash` | 3,45 / 3,07 | Sí (gráfico, 3:1) |
| Country Blue tal cual | blanco | 2,97 | No (por eso existe `CHART_ACCENT`) |
| `divider` (borde de tarjeta) | blanco | 1,30 | Decorativo (no exige 3:1) |
| Bandas de puntuación, idea, pendiente | su fondo | 4,85-15,70 | Sí |
| Ámbar «sin guardar» (punto) | blanco | 1,88 | No exigible (lleva texto) |
| Blanco sobre la portada, «Iniciar sesión» | `alpha(countryBlue,.55)` sobre imagen | 5,9 mediana | Sí |
| Blanco, título y descripción de categoría | velo sobre imagen, zona más clara | ≥ 4,8 | Sí |
| «Imagen generada con IA» (opacidad .75) | imagen de Aventura, 1280 | ~2,3 en lo más claro | **No** |

**Test:** añadir a `tests/shared/ui/theme.test.ts` el caso «el acento como texto se lee sobre el fondo de página», con `theme.palette.accent.text` contra `antiFlash` y blanco.

### Modo oscuro

Valoración: **no ahora**. La app ya tiene su parte oscura (cabecera, portada, velos) y la página clara es lo que la hace tranquila; un modo oscuro obliga a duplicar los semánticos (bandas, idea, ámbar), revisar cada imagen con su velo y probar cada pantalla dos veces, para un producto personal sin petición de usuarios. Si se quiere más adelante, MUI 9 lo permite sin reescribir componentes con `cssVariables: true` y `colorSchemes: { light, dark }` [Leído: `createTheme.d.ts:11`], y la paleta saldría de lo que ya existe:

| Token | Oscuro | Contraste |
|---|---|---|
| `background.default` | `#001312` (`richBlack`) | — |
| `background.paper` | `#0E2523` (papel de `headerTheme`) | — |
| Superficie elevada | `#1F3232` | — |
| `text.primary` / `text.secondary` | `antiFlash` / `loblolly` | 16,97 / 9,48 sobre papel |
| `secondary.main` (relleno) | acento 300 `#A0C9D2` con texto `richBlack` | 10,69 |
| Acento como texto | acento 300 | 9,01 sobre papel |

### Código propuesto para `theme.ts` (color)

```ts
import { alpha, createTheme } from "@mui/material/styles";

export const PALETTE = { /* sin cambios */ } as const;

/** Escala del acento: OKLCH, matiz 211,5°, croma de marca 0,056; 600 = ACCENT. */
export const ACCENT_SCALE = {
  50: "#EEF9FB", 100: "#DEF1F5", 200: "#C4E1E7", 300: "#A0C9D2", 400: "#7DB0BA",
  500: "#6396A0", 600: "#4A7C86", 700: "#37636B", 800: "#254A51", 900: "#163338", 950: "#091E22",
} as const;
export const ACCENT = ACCENT_SCALE[600];
/** El acento como texto o contorno sobre fondos claros: 5,9:1 sobre antiFlash (el 600 se queda en 4,1). */
export const ACCENT_TEXT = ACCENT_SCALE[700];
export const CHART_ACCENT = "#5F929C"; // sin cambios

/** Neutros de la familia de Loblolly (matiz 236°). */
export const NEUTRAL = { 100: "#ECF1F4", 200: "#E1E7EB", 300: "#D0D9DE", 500: "#7B8891" } as const;
export const PALE_TINT = "#E4EAEE";
const SOFT_BORDER = "#DCE3E8";
export const TEXT_SECONDARY = "#4A5A63";

/** Colores con significado: no son de marca y no cambian con la paleta. Aquí solo se nombran. */
export const SEMANTIC = {
  idea: { bg: "#FFF6D6", bgSoft: "#FFFBEB", border: "#F1D98A", text: "#6B4E00", hover: "#FDEFBE" },
  unsaved: { main: "#E8B54D", bg: "#FFF8E5", text: "#8A5A00" },
} as const;

declare module "@mui/material/styles" {
  interface Palette { accent: typeof ACCENT_SCALE & { text: string } }
  interface PaletteOptions { accent?: typeof ACCENT_SCALE & { text: string } }
}

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: PALETTE.richBlack, contrastText: PALETTE.antiFlash },
    secondary: { main: ACCENT, dark: ACCENT_SCALE[800], light: ACCENT_SCALE[300], contrastText: "#FFFFFF" },
    accent: { ...ACCENT_SCALE, text: ACCENT_TEXT },
    text: { primary: PALETTE.midnight, secondary: TEXT_SECONDARY },
    background: { default: PALETTE.antiFlash, paper: "#FFFFFF" },
    divider: SOFT_BORDER,
  },
  components: {
    // El acento como texto, siempre en 700: enlaces y botones de contorno o de texto.
    MuiLink: { styleOverrides: { root: { variants: [{ props: { color: "secondary" }, style: { color: ACCENT_TEXT } }] } } },
    MuiButton: {
      styleOverrides: {
        root: {
          variants: [
            { props: { variant: "outlined", color: "secondary" }, style: { color: ACCENT_TEXT, borderColor: ACCENT_TEXT } },
            { props: { variant: "text", color: "secondary" }, style: { color: ACCENT_TEXT } },
          ],
        },
      },
    },
    // MuiToggleButton y MuiChip: como hoy (design.md, apartado 2), con alpha(ACCENT, …).
  },
});
```

Variables CSS para `skin.css` (el proyecto ya usa `--mlm-accent`): con `cssVariables: { cssVarPrefix: "mlm" }` MUI las genera todas (`--mlm-palette-secondary-main`…). Alternativa más pequeña, sin cambiar el modo del tema: un `GlobalStyles` en `StyleProviders` que publique solo `--mlm-accent`, `--mlm-accent-text`, `--mlm-paper` y `--mlm-scrim` (`rgba(0,0,0,.45)`), y que `ActivitiesSection`/`revealSection` dejen de ponerla a mano. **Por confirmar** qué prefiere el autor; la segunda no toca nada más.

## Tipografía: Titillium Web vs. Jost

### Lo que hay hoy

Ninguna fuente propia. MUI pinta con `"Roboto", "Helvetica", "Arial", sans-serif` (su valor por defecto) y `index.css` declara `system-ui`, que solo afecta a lo que no es MUI. Resultado: Helvetica en Mac, Arial en Windows, Roboto en Android [Leído]. Además, la cabecera, los gráficos (ECharts, que no hereda del tema) y Georgia en las ideas.

### Datos de las dos candidatas [Medido con Fontsource 5.3.1, subconjunto latino, que cubre el español]

| | Titillium Web | Jost |
|---|---|---|
| Pesos | 200, 300, 400, 600, 700, 900 (+ cursivas). **Sin 500** | 100-900 continuo, fuente variable (+ cursiva) |
| Archivos a cargar | 400 + 600 + 700: **36,2 kB** (12,3 + 12,1 + 11,7) | Variable `wght`: **26,6 kB** (uno solo). Los estáticos 400-700 sumarían 40,9 kB |
| Paquete | `@fontsource/titillium-web` 5.3.1 | `@fontsource-variable/jost` 5.3.1 |
| Altura de la x (sobre el cuerpo) | 0,500 | 0,460 (Arial: 0,519) |
| Ancho medio en texto español, 400 | 0,405 em (7 % más estrecha que Arial) | 0,418 em (4 % más estrecha que Arial) |
| «Espiritualidad» en negrita | 6,02 em | 6,39 em (Arial Bold: 6,61) |
| Respaldo (Arial) `size-adjust` | 92,9 % | 96,0 % |
| `ascent-override` / `descent-override` / `line-gap-override` | 122,0 % / 41,8 % / 0 % | 111,4 % / 39,0 % / 0 % |

Dos cosas que cambian lo que se suponía:

- **Jost no es más ancha que lo de hoy.** Sus letras redondas (o, a, d) son anchas, pero el resto es estrecho: en texto español ocupa algo menos que Arial, también en negrita. El título más largo, «Espiritualidad», en el h1 de la cabecera de categoría (`2.75rem` en móvil) mide 281 px con Jost y 265 con Titillium, de 343 disponibles. No hay riesgo de desborde en 375 px con ninguna de las dos [Medido por métricas; **por confirmar** en la captura con la fuente cargada]. Donde Jost sí se nota es en la **altura de la x baja**: a igual tamaño se lee más pequeña, así que necesita un cuerpo algo mayor.
- **Titillium sin 500 rompe la jerarquía en silencio.** MUI usa `fontWeightMedium` (500) en `button`, `subtitle2`, `h6`, pestañas, `Alert` y `Badge` [Leído: `createTypography.js:71,74`, `Button.js`, `Tab.js`]. Sin 500, el navegador busca hacia abajo y elige 400: los títulos de `InfoCard` (`subtitle2`) y los h2 de bloque (`h6`) se verían igual que el texto. Hay que asignar **`fontWeightMedium: 600`**. En el código hay 45 `fontWeight: 600`, 19 de 700 y 1 de 300 [Leído]: todos existen en las dos fuentes; el 300 de `MediaBanner.tsx:70` conviene subirlo a 400 de todos modos.

### Token único para cambiar de fuente

Un archivo nuevo, `src/shared/ui/fonts.ts`, que importa `theme.ts`. Cambiar `FONT_CHOICE` es lo único que hay que tocar para compararlas:

```ts
/** La fuente de la app. Para comparar las candidatas, cambiar solo esta línea. */
export const FONT_CHOICE: "titillium" | "jost" = "jost";

const FALLBACK = 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';

/** Lo que cambia de una a otra: familia, pesos que existen y ajuste del cuerpo. */
export const FONTS = {
  titillium: {
    family: `"Titillium Web", "Titillium Web Fallback", ${FALLBACK}`,
    weights: { regular: 400, medium: 600, bold: 700 }, // sin 500: lo «medio» es 600
    body: { fontSize: "1.0625rem", letterSpacing: "0.01em" }, // estrecha: un punto más y algo de aire
  },
  jost: {
    family: `"Jost Variable", "Jost Fallback", ${FALLBACK}`,
    weights: { regular: 400, medium: 500, bold: 700 },
    body: { fontSize: "1.0625rem", letterSpacing: "0" }, // x baja: el mismo punto más, sin espaciado
  },
} as const;

export const FONT = FONTS[FONT_CHOICE];
/** El texto de las ideas, con voz propia (hoy Georgia copiada en tres sitios). */
export const FONT_QUOTE = 'Georgia, Cambria, "Times New Roman", serif';
```

### Carga: en el proyecto, sin CDN y sin salto

- **CSP:** `vercel.json:18` tiene `font-src 'self' data:`. Una fuente alojada en el proyecto no exige cambiarla; Google Fonts sí exigiría abrirla a `fonts.gstatic.com` (y a `fonts.googleapis.com` en `style-src`), además de la petición a un tercero (RGPD). Se descarta el CDN.
- **Dependencias que harían falta** (no instaladas): `@fontsource/titillium-web` y `@fontsource-variable/jost`. Alternativa sin dependencias: copiar los `woff2` latinos a `src/shared/ui/assets/fonts/` (OFL-1.1 lo permite, con su licencia al lado).
- **Durante la comparación:** importar las dos en `main.tsx` (`import "@fontsource-variable/jost/wght.css"` e `import "@fontsource/titillium-web/{400,600,700}.css"`). Un `@font-face` que no se usa no se descarga, así que en la práctica solo llega la elegida [Leído: comportamiento estándar de carga de fuentes]. Fontsource ya pone `font-display: swap` y `unicode-range` por subconjunto: el latino extendido no se descarga con texto en español.
- **Cuando se decida:** borrar el import de la otra y añadir el `preload` del archivo principal en `index.html`. Con Fontsource el nombre lleva hash; para un preload estable, copiar ese único `woff2` a `public/fonts/` (p. ej. `jost-latin-wght.woff2`) y declararlo a mano:

```html
<link rel="preload" href="/fonts/jost-latin-wght.woff2" as="font" type="font/woff2" crossorigin />
```

- **Respaldo con métricas ajustadas**, en `index.css` (sin capa, como manda ADR-07, apartado 4.1). Valores calculados contra Arial; en Android no hay Arial y `local()` falla, así que allí se ve Roboto sin ajustar (**por confirmar** el salto en un Android real; si molesta, añadir una segunda regla `local("Roboto")` con sus propios valores):

```css
@font-face {
  font-family: "Titillium Web Fallback";
  src: local("Arial"), local("ArialMT");
  size-adjust: 92.9%;
  ascent-override: 122%;
  descent-override: 41.8%;
  line-gap-override: 0%;
}
@font-face {
  font-family: "Jost Fallback";
  src: local("Arial"), local("ArialMT");
  size-adjust: 96%;
  ascent-override: 111.4%;
  descent-override: 39%;
  line-gap-override: 0%;
}
```

Y quitar `font-family` de `:root` en `index.css:6`: la pondrá el tema.

### Escala tipográfica fluida

Base 16 px; las fórmulas `clamp()` van de 375 a 1280 px. Una sola escala sirve para las dos fuentes, porque sus anchos son parecidos (apartado anterior); lo que cambia es el cuerpo y el espaciado, que salen de `FONT.body`.

| Nivel | Variante MUI | Tamaño | Interlineado | Espaciado | Peso | Uso |
|---|---|---|---|---|---|---|
| Display | `display` (nueva) | `clamp(2.5rem, 1.6rem + 3.8vw, 4.5rem)` | 1.0 | -0.02em | bold | Portada y cabecera de categoría |
| h1 | `h1` (y `h4` hoy) | `clamp(1.75rem, 1.45rem + 1.3vw, 2.5rem)` | 1.15 | -0.01em | bold | Título de cada página |
| h2 | `h2` / `h6` hoy | `clamp(1.375rem, 1.25rem + 0.55vw, 1.75rem)` | 1.25 | -0.005em | medium | Título de bloque (`LandingSection`, tarjetas de Inicio) |
| h3 | `h3` / `subtitle1` hoy | `clamp(1.125rem, 1.07rem + 0.25vw, 1.25rem)` | 1.35 | 0 | medium | Título de tarjeta |
| h4-h6 | `h4`-`h6` | 1.125 / 1.0625 / 1rem | 1.4 | 0 | medium | Poco uso: subapartados |
| Cuerpo | `body1` | `FONT.body.fontSize` (1.0625rem) | 1.6 | `FONT.body.letterSpacing` | regular | Texto de lectura |
| Cuerpo pequeño | `body2` | 0.9375rem | 1.55 | igual | regular | Texto de tarjeta (hoy 0,875: sube) |
| Pequeño | `caption` | 0.8125rem | 1.45 | 0.01em | regular | Notas, fechas, privacidad |
| Etiqueta | `overline` / `button` | 0.8125rem / 0.9375rem | 1.4 | 0.06em / 0.01em | medium | Etiquetas (mayúsculas) / botones (sin mayúsculas) |
| Cita | `quote` (nueva) | `clamp(1.15rem, 1.07rem + 0.35vw, 1.3rem)` | 1.5 | 0 | regular | Texto de las ideas, en `FONT_QUOTE` |

```ts
import { FONT, FONT_QUOTE } from "./fonts";

const fluid = (min: number, max: number) => {
  // De 375 a 1280 px: pendiente y origen en rem + vw.
  const slope = (max - min) / ((1280 - 375) / 16);
  const base = min - slope * (375 / 16);
  return `clamp(${min}rem, ${base.toFixed(3)}rem + ${(slope * 100).toFixed(2)}vw, ${max}rem)`;
};

declare module "@mui/material/styles" {
  interface TypographyVariants { display: React.CSSProperties; quote: React.CSSProperties }
  interface TypographyVariantsOptions { display?: React.CSSProperties; quote?: React.CSSProperties }
}
declare module "@mui/material/Typography" {
  interface TypographyPropsVariantOverrides { display: true; quote: true }
}

export const theme = createTheme({
  // …palette…
  typography: {
    fontFamily: FONT.family,
    fontWeightRegular: FONT.weights.regular,
    fontWeightMedium: FONT.weights.medium,
    fontWeightBold: FONT.weights.bold,
    display: { fontSize: fluid(2.5, 4.5), lineHeight: 1, letterSpacing: "-0.02em", fontWeight: FONT.weights.bold },
    h1: { fontSize: fluid(1.75, 2.5), lineHeight: 1.15, letterSpacing: "-0.01em", fontWeight: FONT.weights.bold },
    h2: { fontSize: fluid(1.375, 1.75), lineHeight: 1.25, fontWeight: FONT.weights.medium },
    h3: { fontSize: fluid(1.125, 1.25), lineHeight: 1.35, fontWeight: FONT.weights.medium },
    h4: { fontSize: "1.125rem", lineHeight: 1.4, fontWeight: FONT.weights.medium },
    h5: { fontSize: "1.0625rem", lineHeight: 1.4, fontWeight: FONT.weights.medium },
    h6: { fontSize: "1rem", lineHeight: 1.4, fontWeight: FONT.weights.medium },
    subtitle1: { fontSize: "1rem", lineHeight: 1.5, fontWeight: FONT.weights.medium },
    subtitle2: { fontSize: "0.9375rem", lineHeight: 1.5, fontWeight: FONT.weights.medium },
    body1: { ...FONT.body, lineHeight: 1.6 },
    body2: { fontSize: "0.9375rem", letterSpacing: FONT.body.letterSpacing, lineHeight: 1.55 },
    caption: { fontSize: "0.8125rem", lineHeight: 1.45, letterSpacing: "0.01em" },
    overline: { fontSize: "0.8125rem", lineHeight: 1.4, letterSpacing: "0.06em", fontWeight: FONT.weights.medium },
    button: { fontSize: "0.9375rem", letterSpacing: "0.01em", textTransform: "none", fontWeight: FONT.weights.medium },
    quote: { fontFamily: FONT_QUOTE, fontSize: fluid(1.15, 1.3), lineHeight: 1.5 },
  },
  components: {
    MuiTypography: { defaultProps: { variantMapping: { display: "h1", quote: "p" } } },
  },
});
```

Cambio de nombres a la vez: las páginas pasan de `variant="h5" component="h1"` a `variant="h1"`, y los bloques de `variant="h6"`/`"subtitle1" component="h2"` a `variant="h2"`. Así la regla de `theme.ts:65` (`&:is(h1)` en negrita) sobra. Los gráficos de ECharts no heredan el tema: `fontFamily: FONT.family` en sus `textStyle`.

### Comparativa

| Criterio | Titillium Web | Jost |
|---|---|---|
| Legibilidad del cuerpo | Buena a 17 px con algo de espaciado; las formas cuadradas cansan algo en textos largos (la política de privacidad, las ideas) | Muy buena en titulares; en cuerpo, la x baja pide 17 px, y la «a» de un solo ojo y la «t» corta le dan un aire más de cartel |
| En móvil (375) | La más estrecha: cabe más por línea, «Espiritualidad» a 265 px | Cabe igual de bien (281 px); a 15 px (`body2`) se nota pequeña |
| Carácter | Técnica, de ingeniería (nació en una academia de diseño italiana); fría | Geométrica a lo Futura: limpia, serena, con un punto editorial |
| Encaje con «un espejo honesto, no un examen» | Recuerda a un panel de control; choca con lo tranquilo | Encaja con la portada (simetría, luz, calma) y con las referencias (rasa.com/mantle, identia) |
| Pesos | 6, sin 500 (hay que mapear `medium` a 600) | Continuo 100-900; `medium` es 500 de verdad |
| Peso de lo que se carga | 36,2 kB (3 archivos) | 26,6 kB (1 archivo) |
| Riesgo de salto al cargar | Bajo con el respaldo (92,9 %) | Bajo con el respaldo (96 %) |
| Capturas de las mismas pantallas | **Por confirmar**: no se han hecho con las fuentes instaladas (exigiría añadir las dependencias). Con el script de arriba, dos pasadas cambiando `FONT_CHOICE`; mirar sobre todo Inicio 375, Familia 375 y 1280, la portada y el diálogo de una idea | Igual |

**Combinación posible:** Jost para display y h1-h2, y un cuerpo con más x. Pero Titillium en el cuerpo es justo lo que peor encaja (fría y estrecha), y una tercera familia para el cuerpo añade carga sin necesidad. Si se combina, que sea **Jost en titulares y la fuente del sistema en el cuerpo** (`typography.fontFamily` del sistema y `fontFamily: FONT.family` solo en `display`, `h1` y `h2`): 0 kB más para el cuerpo y lectura nativa en cada móvil.

**Recomendación:** **Jost variable**, en toda la app, con `body1` a 17 px. Pesa menos, tiene el 500 que MUI espera, y su carácter es el de la portada. Titillium solo si, al verla, al autor le gusta su tono técnico. La decisión es del autor, después de ver las dos en la app real.

## Espaciado, radios, sombras y motion

### Espaciado (unidad de MUI: 8 px; sin cambios)

| Token | Valor | Uso |
|---|---|---|
| `0.5` / `1` | 4 / 8 px | Entre icono y texto, dentro de un chip |
| `1.5` / `2` | 12 / 16 px | Dentro de tarjetas (`p: 2`), entre tarjetas (`gap: 2`) |
| `3` | 24 px | Entre grupos dentro de un bloque |
| `GUTTER` | `{ xs: 2, sm: 3, md: 4 }` | Margen lateral de página (hoy `px: 2` en todos los anchos: en tablet queda justo) |
| `SECTION_SPACING` | hoy `{ xs: 3, md: 4 }`; propuesta `{ xs: 5, md: 8 }` | Entre bloques de una página: 40 px en móvil y 64 en escritorio dan el aire de las referencias. Decisión del autor |

### Anchos y rejilla

```ts
/** src/shared/ui/layout.ts (sale de Breadcrumbs.tsx:8-10 y PublicFormBox.tsx:11). */
export const LAYOUT = { form: 440, narrow: 560, prose: 640, page: 1100, wide: 1440 } as const;
export const GUTTER = { xs: 2, sm: 3, md: 4 } as const;
/** Rejilla: 4 columnas en móvil, 8 en tablet, 12 desde md. */
export const GRID = { columns: { xs: 4, sm: 8, md: 12 }, gap: { xs: 2, md: 3 } } as const;
```

### Radios

`shape.borderRadius` sigue en 4 (MUI multiplica: `borderRadius: 2` = 8 px).

| Token | Valor | Uso |
|---|---|---|
| `none` | 0 | Bloques a sangre, cabecera, pestañas de la cabecera |
| `sm` | 4 px | Campos, chips cuadrados, banderas |
| `md` | 8 px | Tarjetas (`InfoCard`) y cajas |
| `lg` | 12 px | Diálogos, la tarjeta de la portada |
| `pill` | 999 | Pastillas («← Categorías», ideas, estados) |

Decisión pendiente del autor: los bloques de Inicio (`IdeasSummary`, `SavedIdeas`, `AgendaSummary`…) y las tarjetas de la cabecera de categoría van cuadrados y las `InfoCard`, a 8 px. Propuesta: tarjetas a 8 px en todas partes (es lo que dice [design.md](design.md), apartado 3) y cuadrado solo lo que va a sangre.

### Sombras y elevación

Diseño plano con borde: se mantiene. Tres niveles y nada más:

| Token | Valor | Uso |
|---|---|---|
| 0 | `none` + `border: 1px solid divider` | Tarjetas, bloques, botones (`disableElevation`) |
| 1 | `0 1px 2px rgba(0,19,18,.06), 0 4px 12px rgba(0,19,18,.06)` | Tarjeta-enlace al pasar el ratón; cabecera compacta |
| 2 | `0 8px 24px rgba(0,19,18,.12)` | Menús, avisos flotantes |
| 3 | `0 16px 48px rgba(0,19,18,.18)` | Diálogos |

```ts
const shadow = (y: number, blur: number, a: number) => `0 ${y}px ${blur}px ${alpha(PALETTE.richBlack, a)}`;
const SHADOWS = ["none", `${shadow(1, 2, 0.06)}, ${shadow(4, 12, 0.06)}`, shadow(8, 24, 0.12), shadow(16, 48, 0.18)];
// shadows: los 25 niveles de MUI apuntan a estos cuatro (0 → 0, 1-4 → 1, 5-12 → 2, 13-24 → 3).
shadows: Array.from({ length: 25 }, (_, i) => SHADOWS[i === 0 ? 0 : i <= 4 ? 1 : i <= 12 ? 2 : 3]) as Shadows,
```

### Iconos

Siempre `@mui/icons-material` por ruta (AGENTS.md). Tres tamaños: `inherit` (1em, dentro de un texto), `small` (20 px, en listas y enlaces) y `medium` (24 px, por defecto). Fuera los 14/16/18 px sueltos. Variante: `Outlined` para los de interfaz (ya es lo más usado) y rellenos solo para un estado elegido (la estrella de «Quiero probarlo»).

### Motion

Coherente con [animations.md](animations.md) (150-200 ms en la interfaz) y [animations-v2.md](animations-v2.md) (curva `cubic-bezier(0.2, 0.7, 0.2, 1)`, 700-900 ms en la portada, respiración de 4 y 6 s):

| Token | Valor | Uso |
|---|---|---|
| `duration.instant` | 100 ms | Color de hover |
| `duration.short` | 150 ms | Botones, bordes, foco |
| `duration.base` | 200 ms | Cabecera, despliegues, fundidos |
| `duration.enter` | 300 ms | Diálogos, menús, avisos |
| `duration.reveal` | 700 ms | Revelado al hacer scroll, título de la portada |
| `breath.in` / `breath.out` | 4 s / 6 s | Respiración guiada, línea de luz |
| `easing.standard` | `cubic-bezier(0.2, 0, 0, 1)` | Casi todo |
| `easing.emphasized` | `cubic-bezier(0.2, 0.7, 0.2, 1)` | Entradas grandes (la de animations-v2) |
| `easing.exit` | `cubic-bezier(0.4, 0, 1, 1)` | Salidas |

```ts
export const MOTION = {
  duration: { instant: 100, short: 150, base: 200, enter: 300, reveal: 700 },
  easing: { standard: "cubic-bezier(0.2, 0, 0, 1)", emphasized: "cubic-bezier(0.2, 0.7, 0.2, 1)", exit: "cubic-bezier(0.4, 0, 1, 1)" },
} as const;

// en createTheme (los dos temas):
motion: { reducedMotion: "system" },
transitions: {
  easing: { easeInOut: MOTION.easing.standard, easeOut: MOTION.easing.emphasized, easeIn: MOTION.easing.exit, sharp: MOTION.easing.standard },
  duration: { shortest: MOTION.duration.instant, shorter: MOTION.duration.short, short: MOTION.duration.base, standard: MOTION.duration.base, enteringScreen: MOTION.duration.enter, leavingScreen: MOTION.duration.base },
},
```

Regla: solo se animan `opacity`, `transform`, `color`, `background-color`, `border-color` y `box-shadow`; nunca `font-size`, `width` o `min-height` (Header y AccountPage hoy). Toda transición escrita a mano lleva su `@media (prefers-reduced-motion: reduce)` o usa `theme.transitions.create()`, que con `reducedMotion: "system"` ya la respeta [Leído: `styles/reducedMotion.d.ts`].

## Propuestas modernas

Cada una funciona primero en 375 px. Coste: S (menos de medio día), M (1-2 días), L (más).

### 5.1 Inicio en rejilla bento (M)

- **Referencia:** rejillas de voyc.ai y rasa.com/mantle: bloques de distinto tamaño que agrupan sin cajas iguales.
- **Antes:** en 1280, todo a una columna de 1.060 px; el radar ocupa unos 180 px en el centro de una caja de 460 de alto; «Ideas para ti» y «Cómo leer esta página» a todo lo ancho.
- **Después:** móvil igual que hoy (una columna). Desde `md`, rejilla de 12: «Tu equilibrio» 7 columnas con el radar más grande, «Ideas para ti» 5 columnas a su lado (con la misma altura); debajo, la evolución en 2 columnas como ya está. La guía, plegable y en 12.
- **Archivos:** `panel/ui/home/Dashboard.tsx`, `assessments/ui/balance/BalanceCard.tsx`, `panel/ui/home/IdeasSummary.tsx`.

```tsx
<Box sx={{ display: "grid", gap: { xs: 2, md: 3 }, gridTemplateColumns: { xs: "1fr", md: "repeat(12, 1fr)" } }}>
  <Box sx={{ gridColumn: { md: "span 7" } }}><BalanceCard /></Box>
  <Box sx={{ gridColumn: { md: "span 5" } }}><IdeasSummary /></Box>
  <Box sx={{ gridColumn: { md: "1 / -1" } }}><EvolutionSection /></Box>
</Box>
```

Cuidado con el CLS (ADR-07, apartado 8): «Ideas para ti» llega después; reservar su alto en `md` con `minHeight` igual al de la tarjeta del radar.

### 5.2 Titular display en la cabecera de categoría y en la portada (S)

- **Referencia:** jbenergies.com, dejongm.com: titular muy grande y cuerpo pequeño, mucho contraste de tamaño.
- **Antes:** `variant="h4"` con `fontSize: { xs: "2.75rem", md: "4rem" }` a mano (`CategoryHeader.tsx:68`); portada `h3`.
- **Después:** `variant="display"` (40 → 72 px fluido), descripción en `body1` con `maxWidth: LAYOUT.prose`, y un `overline` encima con la familia de la categoría si se quiere (p. ej. «Tu vida · Familia»). Con Jost, el titular gana carácter sin cambiar nada más.
- **Archivos:** `landing/CategoryHeader.tsx:68,77`, `pages/Landing.tsx:53`.

### 5.3 Botones en minúscula, planos y con variante para imagen (S)

- **Antes:** mayúsculas de MUI con 22 excepciones, sombra en los rellenos, tres botones de la portada con el mismo `sx` copiado.
- **Después:** `textTransform: "none"` y `disableElevation` en el tema; una variante `onImage` para los botones sobre foto o vídeo (portada, «Medita ahora», «← Categorías»).
- **Archivos:** `shared/ui/theme.ts`; quitar `textTransform` de los 22 sitios; `pages/Landing.tsx:64-85`, `landing/MeditateNow.tsx:123`, `health/ui/WellbeingSections.tsx:101`, `CategoryHeader.tsx:85`.

```ts
declare module "@mui/material/Button" { interface ButtonPropsVariantOverrides { onImage: true } }

MuiButton: {
  defaultProps: { disableElevation: true },
  styleOverrides: {
    root: {
      variants: [{
        props: { variant: "onImage" },
        style: {
          color: PALETTE.antiFlash, backgroundColor: alpha(PALETTE.richBlack, 0.55),
          border: `1px solid ${alpha(PALETTE.antiFlash, 0.28)}`, borderRadius: 999,
          "&:hover": { backgroundColor: alpha(PALETTE.richBlack, 0.75) },
        },
      }],
    },
  },
},
```

### 5.4 Foco visible y áreas táctiles desde el tema (S)

- **Antes:** foco con la onda pálida de MUI; 34 px en los botones de icono pequeños.
- **Después:** anillo de 2 px en acento 700 (6,65:1 sobre blanco) con 2 px de separación; en la cabecera oscura, en `antiFlash` (16,97:1). En pantallas táctiles, 44 px mínimo sin cambiar el aspecto.
- **Archivos:** `shared/ui/theme.ts` (los dos temas); quitar los `outline` sueltos de `AvatarPicker.tsx:51`, `CalendarPage.tsx:148`, `LanguageSwitcher.tsx:36`.

```ts
MuiButtonBase: {
  styleOverrides: {
    root: {
      "&.Mui-focusVisible": { outline: `2px solid ${ACCENT_TEXT}`, outlineOffset: 2 },
      "@media (pointer: coarse)": { minWidth: 44, minHeight: 44 },
    },
  },
},
// headerTheme: el mismo con outline en PALETTE.antiFlash.
```

**Por confirmar:** el `minHeight: 44` en `ButtonBase` alcanza también a `MenuItem`, `Tab`, `Chip` y `AccordionSummary` (que ya miden 48 o más) y a los `Link component="button"` de dentro de un texto; si alguno se descoloca, limitarlo a `MuiIconButton` y `MuiButton`.

### 5.5 Microinteracciones en tarjetas-enlace (S)

- **Referencia:** identia.com, wolfwhale.com: la tarjeta responde al pasar sin efectos de feria.
- **Antes:** «Conectado con» cambia el fondo al pasar (`ConnectedSection.tsx:53`); las demás tarjetas pulsables, nada.
- **Después:** las tarjetas que son enlace suben 2 px, ganan la sombra 1 y su borde pasa a acento 700, en 150 ms; la flecha se desplaza 3 px. Sin movimiento con «reducir movimiento» (solo el color). Las `InfoCard` que no se pulsan, quietas.
- **Archivos:** `landing/ConnectedSection.tsx`, `categories/ui/CategoriesPage.tsx` y una clase `.mlm-card-link` en `css/skin.css`.

```css
.mlm-card-link { transition: transform 150ms var(--mlm-ease), box-shadow 150ms var(--mlm-ease), border-color 150ms var(--mlm-ease); }
.mlm-card-link:hover, .mlm-card-link:focus-visible { border-color: var(--mlm-accent-text); box-shadow: var(--mlm-shadow-1); }
@media (prefers-reduced-motion: no-preference) {
  .mlm-card-link:hover, .mlm-card-link:focus-visible { transform: translateY(-2px); }
}
```

### 5.6 Bloques con más aire y título con más jerarquía (S)

- **Referencia:** mantle de Rasa: secciones amplias, título grande, entrada corta.
- **Antes:** `LandingSection` con `py` de 24/32 px, título `h6` de 20 px con icono.
- **Después:** `py: { xs: 5, md: 8 }`, título `h2` fluido (22 → 28 px), entrada en `body1` con `maxWidth: LAYOUT.prose` y `text-wrap: pretty`. Los bloques alternan fondo `default` y `paper` a sangre si el autor quiere marcar el ritmo (hoy son todos del mismo fondo).
- **Archivos:** `landing/LandingSection.tsx:14-24`, `landing/landingLayout.ts:2`.

### 5.7 Texto que se revela al hacer scroll (S, coordinado con `creative-dev`)

- **Referencia:** las seis referencias lo usan en los titulares.
- **Antes:** nada en las páginas de categoría (la portada tiene su propio plan en animations-v2).
- **Después:** el título de cada `LandingSection` aparece con `opacity` y 12 px de `translateY` al entrar en pantalla, solo en CSS (`animation-timeline: view()`), sin JavaScript ni librerías. Donde no hay soporte (Firefox, **por confirmar** a la fecha) se ve quieto, que es el estado final. Con «reducir movimiento», nada.
- **Archivos:** `css/skin.css`, `landing/LandingSection.tsx` (clase `mlm-reveal-on-scroll`).

```css
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .mlm-reveal-on-scroll { animation: mlm-rise linear both; animation-timeline: view(); animation-range: entry 0% entry 60%; }
  }
}
@keyframes mlm-rise { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
```

El nombre `mlm-rise` coincide con el de animations-v2 (`.mlm-landing-title`): una sola definición para los dos.

### 5.8 Banner de vídeo a sangre con texto que se lee (S)

- **Antes:** frase en peso 300 sobre el vídeo (`MediaBanner.tsx:70`), sin velo medido.
- **Después:** peso 400, `variant="h2"` o `display` pequeño, y un velo de abajo arriba con `alpha(PALETTE.midnight, .6)` como el de la cabecera; comprobar el contraste en el fotograma más claro de cada vídeo (regla de AGENTS.md).
- **Archivos:** `landing/MediaBanner.tsx`.

## Propuesta de nueva versión de design.md

Texto completo. Lo nuevo va marcado con **(nuevo)**; lo demás se mantiene igual.

```markdown
# Diseño de la interfaz

Reglas visuales de las páginas, para que todas se vean de la misma familia. Lo técnico (MUI, capas CSS, mobile-first, carga sin saltos) está en [ADR-07](architecture-decisions/07_UI.md); los tokens (colores, fuente, escala, radios, sombras, movimiento), en `shared/ui/theme.ts`, `fonts.ts` y `layout.ts`. Aquí, cómo se usan.

## 1. Color

- Un solo color vivo: el acento (`secondary` en el tema, `ACCENT`). Marca lo que se puede pulsar o lo que está elegido: botones de acción, opciones marcadas, pestaña activa, bordes que destacan una tarjeta.
- **(nuevo)** El acento tiene una escala (`ACCENT_SCALE`, 50-950, en OKLCH). 600 (`ACCENT`) para rellenos con texto blanco; **700 (`ACCENT_TEXT`) para texto, enlaces y contornos** sobre fondos claros (el 600 no llega a 4,5:1 sobre el fondo de página); 500 (`CHART_ACCENT`) para líneas de gráficos y mapa.
- Los fondos suaves se derivan del acento con `alpha()` (0,07 en reposo, 0,16 al pasar el ratón, 0,08 en cajas de consejo) o de su escala (100, 200). Nunca un color inventado.
- **(nuevo)** Los grises salen de `NEUTRAL` (familia de Loblolly). Ningún hex en un componente.
- Los colores con significado (puntuaciones, error, éxito, ámbar de «sin guardar», amarillo de las ideas) no son de marca y no se tocan. **(nuevo)** Viven nombrados en `SEMANTIC` y `SCORE_BAND_COLORS`, con su fondo, borde y texto.
- **(nuevo)** Todo par texto/fondo nuevo se añade a `tests/shared/ui/theme.test.ts`. Texto sobre imagen: comprobar en su zona más clara.

## 2. Tipografía (nuevo)

- Una familia (`FONT_CHOICE` en `fonts.ts`), alojada en el proyecto, con respaldo de métricas ajustadas. Ninguna fuente de un CDN.
- Escala fluida del tema; nada de `fontSize` a mano. El título de una página es `h1`; el de un bloque, `h2`; el de una tarjeta, `h3`. La portada y las cabeceras de categoría usan `display`.
- Botones en minúscula normal (sin mayúsculas). El texto de las ideas, en `quote`.
- Pesos: regular, medium y bold del tema (`fontWeightMedium` depende de la fuente).

## 3. Botones de opciones

Los que eligen una respuesta (chips y grupos de botones: «Tu familia», «Tu huella», «Tus hábitos»…):

- **Sin marcar:** fondo suave del acento y borde; nunca transparentes (decisión del autor, 20 dic. 2026).
- **Marcados:** rellenos de acento con texto blanco y, en los chips, un icono de check.
- Lo pone el tema (`MuiToggleButton`, `MuiChip` clicable y con contorno): no se repite en cada componente. Un `sx` propio solo si el fondo lo exige (sobre un vídeo, como «Medita ahora»); **(nuevo)** sobre imagen o vídeo, la variante `onImage`.
- Un chip que se marca es un botón con `aria-pressed`.

## 4. Tarjetas y cajas

- **Tarjeta informativa** (`InfoCard`/`InfoCardList`): fondo blanco, borde fino y esquinas de 8 px (`md`); de 1 a 3 columnas según el ancho.
- **Tarjeta destacada:** la misma con el borde de arriba en acento (3 px). Para los bloques principales de una página (lo básico, lo que nunca le das a una IA).
- **Caja de aviso o consejo:** borde izquierdo de acento (4 px). Para un mensaje que hay que leer (líneas de ayuda, «tu ritual», límites de la IA).
- **Pestañas:** la activa, rellena de acento con texto blanco y sin indicador; el panel, con fondo blanco y borde.
- **(nuevo)** Radios: 0 lo que va a sangre, 4 campos, 8 tarjetas, 12 diálogos, 999 pastillas. Sombras: ninguna en reposo; la 1 al pasar por una tarjeta-enlace; 2 en menús; 3 en diálogos. Botones sin sombra.
- **(nuevo)** Una tarjeta que es un enlace responde al pasar el ratón o el foco (borde en acento y 2 px hacia arriba); una que solo informa, no.
- Los enlaces de fuera llevan el icono de «abrir en otra pestaña»; los teléfonos, el de teléfono y `tel:`.

## 5. Bloques de una página

- Cada bloque es un `LandingSection` (icono, título, entrada corta) con el mismo espacio arriba y abajo (`SECTION_SPACING`).
- **(nuevo)** Ancho de página `LAYOUT.page` (1100), de lectura `LAYOUT.prose` (640), de formulario `LAYOUT.form` (440); margen lateral `GUTTER`.
- Lo propio de la categoría va primero; si una pregunta decide lo de debajo («Tu situación», «Tu familia»), la pregunta va la primera.
- Al responder, `ChoiceFeedback` dice «Guardado» y qué ha cambiado, con un enlace que baja al bloque y lo resalta. En una categoría sensible sin activar no dice «Guardado»: pide activarla (`ActivateFirst`).
- Una nota de privacidad pequeña al pie de lo que se guarda.
- Al final de cada página, «Conectado con»: tarjetas-enlace con el icono de la categoría y el borde izquierdo de acento.

## 6. Interacción y accesibilidad (nuevo)

- Todo lo que se pulsa tiene un foco visible (anillo de 2 px del tema) y, en pantallas táctiles, 44 × 44 px como mínimo.
- Movimiento con los tokens `MOTION` (150-300 ms en la interfaz). Solo `opacity`, `transform` y colores. Con «reducir movimiento», nada se desplaza.
- Iconos de `@mui/icons-material`, en `inherit`, `small` o `medium`.

## 7. Imágenes, vídeo y música

- Cabecera de cada categoría: la hace el autor con ChatGPT, sin marcas ni logotipos, y la app dice que está generada con IA (ver la skill `imagenes-con-ia`). **(nuevo)** Ese aviso va sobre una pastilla oscura, como «← Categorías».
- Banner de en medio: un vídeo en bucle sin sonido (Mixkit o Pexels, con licencia libre comprobada) o una imagen; no repite la escena de la cabecera. **(nuevo)** Su texto, con velo y peso normal (no fino).
- Canción opcional, alegre y tranquila, con licencia libre.
- Personas en las imágenes: se describen por rasgos visibles (pelo, barba, ropa, gesto), nunca por etiquetas.
```

## Plan de implementación

Una rama (`feat/design-system`) y una PR por fase, a `develop`. Sin dependencias nuevas hasta la fase 2.

**Fase 1: tokens (sin cambio visible salvo los arreglos)**

- [ ] `theme.ts`: `ACCENT_SCALE`, `ACCENT_TEXT`, `NEUTRAL`, `SEMANTIC`, `palette.accent`, `secondary.dark/light`, `motion.reducedMotion`, `transitions`, `shadows` y overrides de `MuiLink`/`MuiButton` secondary, en los dos temas.
- [ ] `shared/ui/layout.ts` con `LAYOUT`, `GUTTER`, `GRID`; `Breadcrumbs.tsx` y `PublicFormBox.tsx` reexportan para no romper imports.
- [ ] Sustituir los hex y `1100` de la tabla «Estilos fuera del tema».
- [ ] Test: `ACCENT_TEXT` ≥ 4,5 sobre `antiFlash` y blanco; `ACCENT_SCALE[600] === ACCENT`.
- **Aceptación:** `npm run verify` en verde; `grep -rE '"#[0-9A-Fa-f]{6}"' src --include=*.tsx` solo devuelve los de `theme.ts` y `scoreBand.ts`.

**Fase 2: fuente (necesita permiso para instalar `@fontsource-variable/jost` y `@fontsource/titillium-web`)**

- [ ] `fonts.ts` con `FONT_CHOICE`; imports en `main.tsx`; respaldos en `index.css`; quitar `font-family` de `:root`.
- [ ] `typography` del tema con la escala fluida y `fontWeightMedium` de la fuente; `fontFamily` en las opciones de ECharts.
- [ ] Capturas de las dos fuentes con el script; el autor elige; borrar la otra y añadir el `preload`.
- **Aceptación:** CLS de la portada y de una categoría < 0,1 en Lighthouse móvil con la caché vacía; solo una fuente en la pestaña Red.

**Fase 3: componentes compartidos**

- [ ] `MuiButton` (`textTransform`, `disableElevation`, variante `onImage`), `MuiButtonBase` (foco y 44 px táctiles); quitar los 22 `textTransform: "none"` y los `outline` sueltos.
- [ ] `Header.tsx`: corte del menú en `md`; sin animar `font-size`.
- [ ] `HelpLink`, `LanguageSwitcher`, `InterviewSteps`, `InterviewProgress` (foco), `LandingSection` (h2, espaciado), `InfoCard` (h3), `ChoiceFeedback`.
- **Aceptación:** el script no da desbordes en 375/768/1280 ni elementos pulsables de menos de 24 px fuera de un texto; navegar con Tab por Inicio y una categoría enseña siempre dónde está el foco.

**Fase 4: páginas**

- [ ] h1 con `variant="h1"` en las 19 pantallas; `display` en `CategoryHeader` y portada.
- [ ] Bento de Inicio (5.1), tarjetas-enlace (5.5), revelado (5.7), banner (5.8).
- [ ] Radios unificados (cuando el autor decida 0 u 8 px en Inicio).
- [ ] Actualizar `design.md` con el texto aprobado.
- **Aceptación:** capturas de antes y después en los tres anchos revisadas por el autor.

## Checklist

- [ ] Contraste AA en todas las combinaciones (pendiente: acento como texto sobre el fondo, «Imagen generada con IA»)
- [ ] Áreas táctiles ≥ 44 × 44 px (pendiente: ~30 botones de icono, ayuda, idioma, enlaces sueltos)
- [ ] Foco visible en todos los elementos interactivos (pendiente: anillo global; `InterviewProgress`)
- [ ] Sin colores ni tamaños sueltos fuera del tema (pendiente: tabla de «Estilos fuera del tema»)
- [ ] Fuente intercambiable desde un solo token (Titillium Web / Jost)
- [ ] Fuente alojada en el proyecto, sin salto de layout
- [x] Revisado en 375, 768 y 1280 px (capturas de 16 pantallas en local, 24 dic.)
