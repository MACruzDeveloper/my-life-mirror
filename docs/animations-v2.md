# Animaciones v2: la portada, con el diseño primero

Revisión del 24 dic. 2026, sobre la rama `chore/unit-test-cleanup` (v1.5.0). Parte de [animations.md](animations.md) (21 dic.) y se centra en la portada (`/`), la única página que ve alguien que todavía no tiene cuenta. Primero se decide qué tiene que transmitir la portada y después se busca la forma más ligera de conseguirlo. Reglas que aplican: [ADR-07](architecture-decisions/07_UI.md) (capas CSS, móvil primero, carga sin saltos) y [diseño de la interfaz](design.md).

Origen de cada dato, como en v1:

- **[Medido]**: build de producción servido con `vite preview` y Chromium de Playwright emulando un móvil (Pixel 7, CPU 4 veces más lenta, 1,6 Mbit/s y 150 ms de latencia, que es la red que usa Lighthouse en móvil). Dos pasadas por medición. No se ha pasado Lighthouse ni se ha probado en un móvil real.
- **[Leído]**: en el código o en la documentación oficial.
- **[Estimado]**: sin comprobar.

## 1. Conclusión

- **El cuello de botella de la portada es el JavaScript, no la animación.** La portada no muestra nada hasta que se descarga el archivo único de la app, de **733 kB gzip**. LCP y FCP: **4,0 s** [Medido]. Con solo la portada en su archivo, ese archivo baja a **319 kB** y el LCP, a **2,0 s** [Medido]. Este margen es lo que paga cualquier efecto.
- **Three.js sigue descartado, pero por otro motivo.** En v1 se descartaba como adorno. Ahora la portada sí tiene un sitio para un efecto WebGL protagonista: un espejo que responde al tacto, que encaja con el nombre de la app y con su imagen. Pero ese efecto es 2D (una imagen que se deforma), y Three.js pesa **130 kB gzip** solo para pintar un plano con un shader, frente a **12,8 kB** con OGL [Medido] y unos 3-4 kB con WebGL escrito a mano [Estimado].
- **Recomendación:** el concepto medio (apartado 4.2). Una entrada en CSS (0 kB de JS) y después, con el navegador libre, un shader propio en WebGL2, sin dependencias. Se descarga aparte, no se carga con «reducir movimiento» y se para cuando no se ve.

## 2. La portada hoy

### 2.1 Qué es y qué debe transmitir

MyLifeMirror es una app para mirar cómo va tu vida por categorías, ponerte una nota a tu ritmo y recibir ideas concretas. Va dirigida a adultos que quieren pararse a pensar, no competir. La portada tiene que transmitir lo que dice su texto: «un espejo honesto, no un examen». Calma, intimidad, una sola idea fuerte. Nada de premios ni de efectos de feria (RN-04).

### 2.2 Cómo está hecha [Leído]

- **Archivos:** [Landing.tsx](../src/pages/Landing.tsx), [FixedBackdrop.tsx](../src/shared/ui/components/FixedBackdrop.tsx), [PresentationAudio.tsx](../src/pages/PresentationAudio.tsx), [HowItWorks.tsx](../src/shared/ui/components/HowItWorks.tsx) y [PublicLayout.tsx](../src/shared/ui/components/PublicLayout.tsx) con `overlay`.
- **Primera pantalla** (`100svh`): imagen fija a pantalla completa (`portada-a`, 828 o 1672 px, 31 y 56 kB) con un degradado oscuro encima. La imagen: dos mujeres, una con ropa oscura y otra con ropa blanca, que juntan la mano a través de una línea de luz vertical en el centro exacto. Abajo, el título «MyLifeMirror», la descripción, el audio de presentación, «Crear cuenta» e «Iniciar sesión», y una flecha que baja.
- **Segunda pantalla:** la imagen del otro lado del espejo (`portada-b`: la misma sala, invertida y al amanecer), que la primera tapa como una cortina al bajar. Lo consiguen el `position: fixed` y el `clip-path: inset(0)`, también en iOS. Encima, la tarjeta «Cómo funciona», que en escritorio se desliza a la izquierda una sola vez (1,4 s, `IntersectionObserver`).
- **Movimiento:** solo la cortina, el deslizamiento de la tarjeta y el desplazamiento suave de la flecha. Los tres se quitan con «reducir movimiento». Sin barra de desplazamiento (decisión del autor).
- **Fuente:** la del sistema (`system-ui`), sin fuentes web.

### 2.3 Medición [Medido]

| Métrica | Hoy | Con solo la portada en su archivo |
|---|---|---|
| JS inicial | 733 kB gzip (2.281 kB sin comprimir) | 319 kB gzip (963 kB) |
| FCP = LCP | 4,0-4,1 s | 2,0 s |
| Elemento LCP | El párrafo de descripción | El mismo |
| CLS | 0 | 0 |
| Tiempo bloqueado (tareas largas) | 45-99 ms | 3-11 ms |
| Imágenes | 31 + 33 kB | Igual |

- El elemento LCP es el texto y no la imagen, aunque la imagen sea más grande [Medido]. Lo más probable es que Chrome descarte como LCP una imagen de fondo fija que ocupa toda la pantalla [Estimado]. Sea cual sea la causa, el LCP depende de que React pinte el texto, y adelantar la imagen no lo arreglaría.
- Las traducciones de los dos idiomas van en el archivo inicial: 81 kB gzip el inglés y 83 kB el español [Medido]. Son la mitad del archivo de la portada.
- La segunda columna se midió con una entrada temporal (portada, `PublicLayout`, tema e i18n), fuera del código de la app.

## 3. Revisión de las conclusiones de v1

| v1 | Veredicto | Por qué |
|---|---|---|
| 1. «No hacen falta más librerías de animación» | **Se mantiene** para la app, **con un matiz** para la portada | Dentro de la app, CSS y MUI siguen bastando. La portada admite un efecto WebGL, pero escrito a mano, sin librería (apartado 5). |
| 1.1 JS inicial de 720 kB | **Cambia la prioridad** | Ya son 733 kB. v1 dejaba «separar todas las pantallas» en el tablero. Es lo que más mejora la portada (4,0 a 2,0 s), así que pasa a ser la PR 1. |
| 2.1 `ScoreBars` en diferido | Se mantiene, **pendiente** | `ResultsPage.tsx:12` sigue importándolo directamente. Se resuelve solo al separar las rutas, porque Resultados queda en su propio archivo; el `lazy` sigue sirviendo dentro de la app. |
| 2.2 MUI ignora «reducir movimiento» | Se mantiene, **pendiente** | `theme.ts` no tiene `motion`. Hay que arreglarlo antes de añadir movimiento a la portada. |
| 2.3 Páginas que se abren a mitad | **Hecho** | `ScrollToTopOnNavigate` en `App.tsx` (ADR-07, apartado 5). |
| 2.4 y 3.1 Respiración guiada | Se mantiene, pendiente | Sin cambios. El ritmo de 4 s y 6 s se reutiliza en la línea de luz de la portada (apartado 4.2), para que las dos cosas tengan la misma cadencia. |
| 2.5 Transiciones propias sin alternativa reducida | Se mantiene, pendiente | `Header`, `AccountPage`, `ExpandToggle` y `VideosSection` siguen sin la media query. |
| 3.2 Radar «antes y ahora» | Sin cambios | Sigue esperando la confirmación del autor. |
| 3.3 Transición entre páginas | Se mantiene y **se amplía** | Añadir el paso de la portada a «Crear cuenta» (apartado 7, PR 6). |
| 3.4 Mapa de viajes | Sin cambios | Opcional. |
| 5. Gráficos en 3D | **Se mantiene** | La perspectiva deforma los valores. Por lo mismo, el concepto ambicioso (4.3) no puede presentarse como una lectura de datos. |
| 5. Globo 3D de viajes | **Se mantiene** | 130-134 kB de Three.js, medidos de nuevo (r188), por algo que el mapa actual ya resuelve con teclado y zoom. |
| 5. GSAP | **Se mantiene, con matiz** | Gratis para uso comercial, también SplitText (licencia «Standard», sin coste, de Webflow) [Leído], pero pesa 30 kB con SplitText y 47 con ScrollTrigger [Medido]. La entrada de la portada no puede esperar a un archivo diferido: el título aparecería quieto y luego se animaría. Y la cortina y la apertura se hacen con CSS. Entra solo en el concepto ambicioso. |
| 5. Motion | Se mantiene | No hay coreografías en React que lo pidan. |
| 5. Bloques que aparecen al bajar | Se mantiene para la app | En la portada no hay bloques así: son dos pantallas y la tarjeta ya tiene su movimiento. |
| 5. Parallax, partículas y fondos animados | **Cambia, solo para la portada** | En las páginas de categoría competían con el vídeo. La portada no tiene vídeo, y un efecto que forma parte del mensaje (el espejo) no es adorno. Condiciones: uno solo, que se cargue después del LCP, que se pare fuera de pantalla y que no exista con «reducir movimiento». Partículas, no. |
| 5. Confeti, rachas, contadores | Se mantiene | RN-04. |
| 5. Migrar a Astro | Se mantiene | Separar la portada en su propio archivo ya da 2,0 s. Generar un HTML estático de la portada se mira solo si Lighthouse no llega a 90 tras las PR 1 y 2. |

## 4. Conceptos de portada

Los tres parten de lo que ya hay: la imagen con la línea de luz en el centro es el mejor recurso de la portada, y ningún concepto la sustituye. La línea cae siempre en el centro de la pantalla (`background-size: cover` y `center`), así que un elemento al 50 % del ancho queda encima de ella en cualquier tamaño.

### 4.1 Ligero: «La línea de luz»

- **Al cargar:** la imagen y el texto, como ahora. La línea de luz crece desde el centro (unos 900 ms). Debajo del título, su reflejo invertido y difuminado, como sobre el suelo brillante de la imagen. El título sube unos píxeles y aparece; la descripción, que es el LCP, no se anima.
- **Después:** la línea «respira», un brillo lento de 10 s (4 s subiendo y 6 s bajando, el ritmo de `BreathingCircle`).
- **Al bajar:** en vez de la cortina, la línea se abre desde el centro hacia los lados y deja ver la segunda imagen. Usa CSS `animation-timeline: view()`, con un 90 % de soporte (Chrome 115, Safari 26, Firefox 159 [Leído, caniuse]). Sin soporte, queda la cortina de hoy.
- **Al pasar el ratón:** nada nuevo.
- **Referencia:** jbenergies (sin WebGL, imagen y movimiento al bajar) e identia (texto que se revela).
- **Técnica:** clases `mlm-` en `skin.css`, `@keyframes`, `animation-timeline` y un reflejo con `transform: scaleY(-1)` y `mask-image`, todo con `aria-hidden`.
- **Coste:** 0 kB de JS y alrededor de 1 kB de CSS [Estimado]. Solo se animan `transform`, `opacity` y `clip-path`.
- **Con «reducir movimiento»:** la línea queda encendida y quieta, sin reflejo animado, y la segunda imagen aparece con el desplazamiento normal (como `FixedBackdrop` hoy).
- **Skills que practica:** scroll-driven animations en CSS, patrones de movimiento reutilizables, accesibilidad del texto animado y Core Web Vitals.

### 4.2 Medio: «El espejo que responde» (recomendado)

- **Al cargar:** igual que el ligero. Cuando el navegador queda libre, aparece encima de la imagen, con un fundido, un canvas que pinta la misma imagen. Su primer fotograma es idéntico, así que no se nota el cambio.
- **Después:** la superficie se comporta como un cristal. Alrededor de la línea de luz hay una refracción muy leve que se mueve despacio, y la línea respira con el ritmo de 4 s y 6 s.
- **Al pasar el ratón o tocar:** una onda sale del punto de contacto, como el gesto de las manos de la imagen, y se apaga en algo más de 1 s. En móvil, al tocar; sin giroscopio, que en iOS pide permiso.
- **Al bajar:** la línea se abre como en el ligero. El canvas se para en cuanto la primera pantalla deja de verse.
- **Referencia:** wolfwhale y rasa (un solo elemento WebGL en el hero, el resto HTML).
- **Técnica:** el ligero más un fragment shader en WebGL2 escrito a mano: un triángulo a pantalla completa, una textura (la imagen ya descargada) y cuatro uniforms (tiempo, respiración, posición y edad de la onda). Se descarga aparte con `lazy()`.
- **Coste:**
  - Archivo diferido: unos 3-4 kB gzip con WebGL a mano [Estimado], o 12,8 kB con OGL [Medido].
  - Imágenes: 0 kB más, porque reutiliza la de la portada, que ya está en la caché.
  - GPU: dos lecturas de textura por píxel, a 585 × 1.266 en móvil con el `devicePixelRatio` limitado a 1,5 [Estimado: poco para cualquier GPU de móvil].
  - Hilo principal: crear el contexto y compilar el shader, una vez y después del LCP.
- **Con «reducir movimiento»** (o con `saveData`, o sin WebGL2): el canvas no se descarga, y queda la portada del concepto ligero en su versión quieta.
- **Skills que practica:** WebGL y GLSL, carga diferida, un bucle de render que se para solo, accesibilidad de un canvas decorativo, Core Web Vitals y Playwright.

### 4.3 Ambicioso: «Tu reflejo, en 3D»

- **Al cargar:** una escena 3D con el suelo brillante de la imagen. Se ven 12 luces, una por categoría, que se reflejan en el suelo.
- **Al bajar** (sección fijada con *pin*, unas tres pantallas): las luces suben hasta unas notas de ejemplo, forman la silueta del radar de equilibrio y la cámara gira hasta que el reflejo «eres tú». Al final llegan los botones.
- **Al pasar el ratón:** la cámara sigue un poco al cursor.
- **Referencia:** the-illusion-of-separateness y voyc (storytelling al bajar, Three.js, GSAP y Lenis).
- **Técnica:** Three.js con materiales de reflejo, GSAP con ScrollTrigger y SplitText, y Lenis.
- **Coste:** unos 190 kB gzip diferidos (134 de Three.js, 47 de GSAP y 7 de Lenis [Medido]), más el entorno de iluminación. GPU alta en móvil (reflejos). Lenis choca con la cortina actual y con el desplazamiento sin barra.
- **Con «reducir movimiento»:** una imagen fija del radar de ejemplo y el texto debajo, sin *pin*.
- **Problemas de encaje:** enseña notas que no son de nadie y en 3D, justo lo que v1 descarta por deformar los valores. Una forma que «crece» se lee como un premio (RN-04). Y la imagen actual, que ya cuenta la idea del espejo, desaparece.
- **Skills que practica:** casi todas (Three.js, visualización de datos en 3D, GSAP, ScrollTrigger, SplitText, Lenis). Por eso sirve como ejercicio aparte (apartado 6), no como portada.

## 5. Decisión sobre Three.js y WebGL

| Opción | Gzip diferido | Lo que da | Veredicto |
|---|---|---|---|
| CSS (concepto 4.1) | 0 kB | Línea, reflejo, apertura al bajar | **Sí**, es la base |
| SVG con filtros (`feTurbulence`, `feDisplacementMap`) | 0 kB | Onda sobre la imagen | No: caro de animar en móvil y con fallos en Safari [Estimado] |
| WebGL2 escrito a mano | unos 3-4 kB [Estimado] | Cristal, onda y respiración | **Sí**, recomendado |
| OGL 1.0.11 (Unlicense) | 12,8 kB [Medido] | Lo mismo, con menos código propio | Alternativa, si el código a mano crece |
| Three.js r188 (MIT) | 130 kB para un plano, 134 con una escena sencilla [Medido] | Escena 3D real | **No** para este efecto |
| GSAP + SplitText (+ ScrollTrigger) | 30 (47) kB [Medido] | Timeline de la entrada, *pin* | No: la entrada tiene que ir en CSS para no esperar a un archivo diferido |

- **Por qué no Three.js:** pagaría 130 kB por una cámara, una escena y un gestor de materiales que un efecto sobre una imagen no usa. Diez veces lo de OGL para los mismos píxeles.
- **Por qué WebGL a mano y no OGL:** el código cabe en un archivo de unas 100 líneas (compilar, un triángulo, una textura, uniforms, liberar). El proyecto ya prefiere no añadir dependencias (`vercel` se usa por `npx` por sus vulnerabilidades). Y para practicar enseña más.
- **Cuándo se reconsidera Three.js:** si la portada tiene que contar una historia con objetos 3D de verdad (concepto 4.3), o si una parte pública (las guías del [informe SEO](informe-seo.md)) necesita 3D real. Antes de eso, separar las rutas y las traducciones (PR 1 y 2).

### 5.1 Presupuesto de la portada

| Concepto | Hoy | Objetivo |
|---|---|---|
| JS inicial de la portada | 733 kB gzip | ≤ 320 kB tras la PR 1; ≤ 240 kB tras la PR 2 [Estimado: 319 menos unos 81 del inglés] |
| JS diferido de la portada | 0 | ≤ 15 kB gzip, todo el efecto |
| LCP en móvil (emulado) | 4,0 s | ≤ 2,2 s, y nunca peor por el efecto |
| CLS | 0 | 0 |
| Tiempo bloqueado | 45-99 ms | ≤ 150 ms con el efecto incluido |
| Un fotograma del shader | No hay | ≤ 4 ms en un móvil medio; si no se toca, se pinta a 30 fps |
| Lighthouse móvil, las cuatro categorías | Sin medir | ≥ 90 |

Para medir Lighthouse sin instalarlo en el proyecto (se descarga con `npx`, como `vercel`): `npm run build && npx vite preview`, y en otra terminal `npx -y lighthouse http://localhost:4173/ --form-factor=mobile --output=html --output-path=./lighthouse-portada.html`. El informe no se sube a Git.

## 6. Concepto recomendado: detalle técnico

### 6.1 Piezas

| Archivo | Qué hace |
|---|---|
| `src/App.tsx` | La portada se importa directamente; el resto de rutas, con `lazy()` y `Suspense` con `PageLoader` (ADR-07, apartado 8) |
| `src/shared/ui/i18n/index.ts` | El español va en el archivo inicial; el inglés se descarga al elegirlo, o antes de pintar si estaba guardado |
| `src/shared/ui/components/FixedBackdrop.tsx` | El degradado pasa a una capa propia, encima de la imagen y del canvas, para que el canvas nunca baje el contraste del texto |
| `src/pages/landing/MirrorSeam.tsx` | La línea de luz y el reflejo del título, con `aria-hidden`. Estilos `mlm-seam` y `mlm-title-reflection` en `skin.css` |
| `src/pages/landing/MirrorCanvas.tsx` | Decide si se monta (movimiento, `saveData`, WebGL2), espera a que el navegador quede libre y pinta un `<canvas aria-hidden>` fijo |
| `src/pages/landing/mirrorGl.ts` | WebGL2: contexto, shader, textura con el mismo encuadre que `cover`, bucle, pausa y liberación |
| `src/pages/landing/mirror.frag.glsl` | El shader, importado con `?raw` (Vite, sin plugin) |

No hace falta tocar la política de contenido de `vercel.json`: la textura es una imagen del propio dominio, no hay workers ni `blob:`, y el shader va dentro del JS [Leído].

### 6.2 Orden de carga

1. HTML y JS de la portada. React pinta la imagen (CSS) y el texto: es el LCP, sin esperar a nada más.
2. CSS: la línea crece, el título aparece y la línea empieza a respirar.
3. Evento `load` y luego `requestIdleCallback` (con `setTimeout` donde no existe): se descarga `MirrorCanvas`.
4. Se crea el contexto y se sube la textura (la misma imagen, ya en caché). Se pinta un fotograma y el canvas pasa de `opacity: 0` a 1.
5. El bucle corre solo mientras la primera pantalla se ve y la pestaña está visible.

### 6.3 Código de arranque

La entrada, solo con preferencia de movimiento (en `skin.css`, sin capa y sin `!important`):

```css
@media (prefers-reduced-motion: no-preference) {
  .mlm-seam { animation: mlm-seam-grow 900ms cubic-bezier(0.2, 0.7, 0.2, 1) both, mlm-seam-breathe 10s ease-in-out 900ms infinite; }
  .mlm-landing-title { animation: mlm-rise 700ms ease-out 200ms both; }
}
@keyframes mlm-seam-grow { from { transform: scaleY(0); } }
@keyframes mlm-seam-breathe { 40% { opacity: 1; } 0%, 100% { opacity: 0.55; } }
@keyframes mlm-rise { from { opacity: 0; transform: translateY(12px); } }
```

La carga diferida y la pausa:

```tsx
const MirrorCanvas = lazy(() => import("./landing/MirrorCanvas"));

function useMirrorAllowed() {
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    if (reduce || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const start = () => (window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 1)))(() => setIdle(true));
    if (document.readyState === "complete") start(); else window.addEventListener("load", start, { once: true });
  }, [reduce]);
  return idle && !reduce;
}

// En mirrorGl.ts: el bucle solo corre si la portada se ve y la pestaña está visible.
const visible = { screen: true, tab: !document.hidden };
new IntersectionObserver(([entry]) => { visible.screen = entry.isIntersecting; resume(); }).observe(hero);
document.addEventListener("visibilitychange", () => { visible.tab = !document.hidden; resume(); });
canvas.addEventListener("webglcontextlost", () => dispose()); // queda la imagen de debajo
renderer.dpr = Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2);
```

El shader no puede subir el brillo de la mitad de abajo, donde va el texto. La onda y la refracción se limitan a la zona de las figuras, y el degradado (6.1) queda siempre encima. La onda dura unos 1,2 s y no se repite si no se vuelve a tocar, así que no hay destellos (más de 3 por segundo, WCAG 2.3.1).

### 6.4 Con «reducir movimiento»

- Sin canvas: el archivo ni se pide.
- Sin crecimiento ni respiración: la línea queda encendida y quieta.
- Sin la apertura al bajar: la segunda imagen aparece con el desplazamiento normal, como hoy.
- Sin desplazamiento suave en la flecha, como hoy.

### 6.5 Pruebas

- **Playwright** (`e2e/landing.spec.ts`; amplía el test de UX-08, sin test nuevo de recorrido):
  - Con `reducedMotion: "reduce"`, no se pide el archivo de `MirrorCanvas` y no hay `canvas`.
  - Sin la preferencia, el canvas aparece con `aria-hidden="true"`.
  - El foco con Tab sigue el orden de hoy: idioma, audio, botones, flecha.
- **CLS:** el `PerformanceObserver` de `layout-shift` de ADR-07, apartado 8, en carga en frío y con el canvas incluido: tiene que dar 0.
- **Vitest:** la función que ajusta la imagen al canvas (que coincida con `cover` en vertical, horizontal y cuadrado). Es la que puede hacer que el canvas «salte» sobre la imagen. El resto es visual: se prueba a mano.
- **A mano:** un móvil real con iOS y otro con Android: batería y temperatura en 2 minutos con la portada abierta, el modo de bajo consumo de iOS (limita a 30 fps) y la apertura al bajar en Safari 26.

## 7. Plan, por PR

Una rama y una PR por tarea, a `develop`. Antes, las PR 1 a 3 de v1 que siguen pendientes se reordenan así:

| PR | Contenido | Aceptación |
|---|---|---|
| 1 | Rutas en archivos aparte: `lazy()` en `App.tsx` salvo la portada, `Suspense` con `PageLoader` (incluye v1, 2.1) | La portada carga ≤ 320 kB gzip; LCP emulado ≤ 2,2 s; CLS 0 al entrar en cada ruta; E2E en verde |
| 2 | El inglés, bajo demanda | JS inicial ≤ 240 kB; quien tiene el inglés guardado no ve el español ni un instante; cambiar de idioma sigue funcionando |
| 3 | «Reducir movimiento» en toda la app (v1, 2.2 y 2.5) | Como en v1 |
| 4 | Portada, concepto ligero: línea, reflejo, entrada y apertura al bajar; el degradado en su propia capa | 0 kB de JS más; LCP igual que tras la PR 2; contraste igual que hoy; quieta con «reducir movimiento» (Playwright) |
| 5 | El espejo en WebGL2 (`MirrorCanvas`, `mirrorGl.ts`, shader) | Archivo diferido ≤ 15 kB; no se pide con «reducir movimiento»; el bucle se para fuera de pantalla; Lighthouse móvil ≥ 90 en las cuatro |
| 6 | Transición de la portada a «Crear cuenta» y entre páginas (v1, 3.3) | Como en v1; sin animación con «reducir movimiento» |

Después siguen las de v1: respiración guiada (3.1) y mapa de viajes (3.4).

Para practicar Three.js, React Three Fiber, GSAP y Lenis sin cargar la app: el concepto 4.3 en un repositorio aparte, con las mismas notas de ejemplo. Lo que salga bien (un patrón de pausa, la carga diferida) puede volver a la app.

## 8. Mapa de skills

| Skill | Dónde se practica |
|---|---|
| GSAP, ScrollTrigger, SplitText | **Sin cubrir en la app**: solo en el repositorio aparte (concepto 4.3) |
| Motion para React | **Sin cubrir**: no hay coreografías en React que lo pidan |
| Three.js y visualización 3D de datos | **Sin cubrir en la app**: repositorio aparte. En la app, WebGL2 y GLSL a mano (PR 5) |
| Scroll-driven animations en CSS | PR 4: apertura de la línea al bajar |
| View Transitions | PR 6 |
| Animación SVG y Canvas | Canvas en la PR 5; SVG, sin cubrir |
| Astro | **Sin cubrir**: se mantiene el descarte de v1 |
| Patrones de movimiento reutilizables | `useMirrorAllowed` (carga solo si se puede) y las clases `mlm-` de entrada |
| Accesibilidad con movimiento | PR 3, 4 y 5: «reducir movimiento», `aria-hidden`, contraste, sin destellos |
| Core Web Vitals | PR 1, 2 y 5, con el presupuesto del apartado 5.1 |
| Playwright | PR 4 y 5 (6.5) |
| Tailwind | **Sin cubrir**: la app usa MUI y capas CSS (ADR-07) |

## 9. Riesgos

- **Que el canvas «salte» sobre la imagen:** si el encuadre del shader no coincide con `cover`, la imagen se mueve al aparecer el canvas. Mitigación: la función de encuadre con test y el fundido de entrada.
- **Contraste:** si el canvas queda por encima del degradado, el texto blanco pierde contraste. El degradado va en su capa, encima de todo (6.1), y se vuelve a medir en la zona más clara (la ropa blanca).
- **iOS:** canvas fijo dentro de `clip-path`, contexto perdido al cambiar de app y 30 fps en bajo consumo. Probar en un móvil real antes de cerrar la PR 5; si falla, el efecto solo en escritorio.
- **Batería:** un bucle que no se para. Mitigación: pausa por visibilidad y 30 fps cuando nadie toca la pantalla.
- **StrictMode:** en desarrollo, el componente se monta dos veces. El efecto tiene que liberar el contexto (`WEBGL_lose_context`) al desmontarse.
- **Tests con jsdom:** no hay WebGL. `MirrorCanvas` no pinta nada si no hay contexto, y los tests actuales no cambian.
- **Separar las rutas (PR 1):** un `Suspense` sin sitio reservado vuelve a dar CLS. Siempre `PageLoader`.
- **Inglés bajo demanda (PR 2):** si se pinta antes de cargarlo, quien eligió inglés ve el español un instante. Esperar a la descarga antes del primer render solo en ese caso.
- **La tabla de referencias** (voyc, wolfwhale, rasa…) no se ha vuelto a comprobar. La decisión no depende de ella: se basa en las mediciones de este documento.

## 10. Fuentes

- [caniuse: `animation-timeline: scroll()`](https://caniuse.com/mdn-css_properties_animation-timeline_scroll)
- [GSAP: licencia Standard](https://gsap.com/standard-license)
- [web.dev: Largest Contentful Paint](https://web.dev/articles/lcp)
- [MDN: `requestIdleCallback`](https://developer.mozilla.org/docs/Web/API/Window/requestIdleCallback)
- [WCAG 2.3.1: tres destellos o por debajo del umbral](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html)
- Versiones y licencias, en `npm view`: three 0.188.0 (MIT), ogl 1.0.11 (Unlicense), gsap 3.15.1 (Standard) y lenis 1.3.32 (MIT).
