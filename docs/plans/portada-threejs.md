# Plan: rendimiento de la app y portada con Three.js

24 dic. 2026. Parte de [animations-v2.md](../animations-v2.md), que recomienda un shader en WebGL2 escrito a mano y deja Three.js fuera por peso. **Decisión del autor (24 dic.):** la portada hace de portfolio del proyecto, así que se acepta Three.js en ella como excepción, para practicarlo en un caso real. Lo demás de animations-v2 se mantiene: primero ganar margen en toda la app, el LCP siempre en HTML, nada de movimiento con «reducir movimiento» y RN-04 (nada que parezca un premio).

## 1. La excepción, acotada

- **Solo en la portada** (`/`). Dentro de la app no entra Three.js: CSS y MUI siguen bastando (animations.md, apartado 5).
- **Siempre en diferido**: ni la portada ni ninguna otra ruta lo descargan para pintar. Se pide después del evento `load`, con el navegador libre, y nunca con «reducir movimiento», `saveData` o sin WebGL2.
- **Three.js sin envoltorio**, no React Three Fiber: la escena es un solo objeto y R3F añadiría unos 40 kB más [Estimado] y un segundo reconciliador. Si más adelante hay una escena con varias piezas, se reconsidera.
- **Sin Lenis**: choca con la cortina actual y con el desplazamiento sin barra (decisión del autor), y cambia cómo se baja con teclado y lector de pantalla.
- **Presupuesto** (amplía el de animations-v2, apartado 5.1):

| Concepto | Objetivo |
|---|---|
| JS inicial de la portada | ≤ 240 kB gzip (tras las fases 1 y 2) |
| JS diferido de la portada | ≤ 200 kB gzip: Three.js (unos 130-150 kB [Medido en v2: 130 para un plano]) más GSAP con ScrollTrigger y SplitText (unos 47 kB [Medido en v2]) |
| LCP en móvil emulado | ≤ 2,2 s, igual con y sin la escena |
| CLS | 0 |
| Lighthouse móvil, las cuatro | ≥ 90 |
| Un fotograma | ≤ 8 ms en un móvil medio; 30 fps si nadie toca |

El riesgo del presupuesto es el **tiempo bloqueado**: interpretar 130-150 kB de Three.js en un móvil lento puede dar una tarea larga, y Lighthouse la cuenta si cae antes de que la página quede quieta. Se mide en la fase 5. Si pasa de 150 ms: cargar la escena al primer gesto (mover el ratón, tocar o bajar) en vez de al quedar libre.

## 2. Concepto: «Cruzar el espejo»

Revisado el 29 dic. con la imagen definitiva, en plano abierto: la figura, de espaldas en una sala amplia, fría y con lluvia en el ventanal (el ruido), frente a un espejo de pie, entero en el encuadre, en el que su reflejo, sereno, está en la misma sala al amanecer (la claridad). La idea viene del monólogo ante el espejo de *La hora 25* y del pasillo que se estira de las pesadillas de *Max Payne*, como ambiente, sin copiar nada de ninguna de las dos.

- **El espejo que responde al ratón (fase 6), solo en escritorio** (decisión del autor, 28 dic.): con pantalla de 900 px o más y ratón. En móvil, la imagen y la línea en CSS.
- **El túnel (fase 7), también en el móvil y la tableta** (30 dic.): no depende del ratón, solo del desplazamiento. Nunca con «reducir movimiento», ahorro de datos, sin WebGL2 o con menos de 4 GB de memoria (`canShowTunnel`); entonces, la foto se acerca al cristal solo con CSS (`.mlm-dive`).
- **Al cargar** (sin JS diferido): la línea de luz se enciende sobre el canto del espejo, en CSS (fase 5). El título no se anima: se veía entrar dos veces (29 dic.). La descripción, que es el LCP, no se anima.
- **Al mover el ratón** (fase 6): el espejo cobra vida. Un brillo frío recorre el cristal siguiendo el puntero y el reflejo se ondula un poco; lo que está delante del espejo (la figura) no se deforma. A la vez llueve en el ventanal: más fuerte con el ratón a la izquierda, en el ruido, y más suave junto al espejo; dentro del espejo no llueve. La figura y la planta no se mojan (su silueta, sacada con Vision de macOS, va en `portada-a-mask.png`). Al pararse el ratón, todo vuelve a la foto en unos segundos (WCAG 2.2.2). Quieto, no se distingue de la foto.
- **Al bajar** (fase 7, hecha): la cámara avanza hasta el espejo y entra. Dentro, un túnel de reflejos infinitos (lo que pasa entre dos espejos enfrentados) que se alarga durante unos 5 segundos de desplazamiento, con alguna queja que pasa a los lados como ruido («no hay manera de quitarme este estrés», de prueba). Al fondo, la luz se abre y se atraviesa como un espejo líquido, sin cristales rotos. Al salir, la claridad: la segunda imagen y la descripción; con sesión, el radar. Lo mueve siempre el desplazamiento, nunca solo, y sin destellos (WCAG 2.3.1).
- **Con «reducir movimiento»** (o sin WebGL2, o con `saveData`): ni Three.js ni GSAP se descargan. Queda la portada con la línea encendida y quieta, y la segunda imagen aparece con el desplazamiento normal.

Por qué este y no el ambicioso de animations-v2 (apartado 4.3): aquel enseñaba notas de ejemplo en 3D, que se leen como un premio (RN-04) y deforman los valores, y quitaba la imagen. Este usa el 3D para lo que no hace el 2D (refracción y profundidad reales), mantiene el mensaje y no enseña datos.

## 3. Piezas

| Archivo | Qué hace |
|---|---|
| `src/pages/landing/MirrorSeam.tsx` | La línea de luz y la entrada del título, en CSS (`mlm-seam`, `mlm-rise` en `skin.css`) |
| `src/pages/landing/useMirrorAllowed.ts` | Decide si se carga la escena: movimiento, `saveData`, WebGL2 y navegador libre |
| `src/pages/landing/MirrorScene.tsx` | Se importa con `lazy()`. Monta el `<canvas aria-hidden>` y llama a la escena |
| `src/pages/landing/mirrorScene.ts` | Three.js: renderer (`devicePixelRatio` máximo 1,5 en móvil y 2 en escritorio), cámara, fondo con el mismo encuadre que `cover`, lámina, luz, bucle, pausa y liberación (`dispose` y `WEBGL_lose_context`) |
| `src/pages/landing/MirrorTunnel.tsx`, `tunnelScene.ts`, `tunnelGeometry.ts` | Fase 7: el tramo del túnel entre las dos partes, su shader y su geometría (probada). Sin GSAP: el avance lo da el propio desplazamiento, y «Cómo funciona» entra por palabras en CSS (`.mlm-word`) |
| `src/shared/ui/components/FixedBackdrop.tsx` | El degradado pasa a su propia capa, encima de la imagen y del canvas, para que el texto no pierda contraste |

- **Contraste:** la lámina va en la mitad de arriba, sobre las figuras. Nunca por encima del degradado ni detrás del texto. Se mide en la zona más clara (la ropa blanca).
- **Política de contenido:** sin cambios. Three.js y GSAP se sirven desde el propio dominio, la textura es una imagen propia y no hay workers ni `blob:` [Leído en v2, apartado 6.1; comprobar al montar el renderer].
- **Dependencias nuevas:** `three` (MIT), solo en los archivos diferidos. GSAP se descartó al hacer la fase 7 (29 dic.): lo que hacía falta (leer cuánto se ha bajado y partir un texto en palabras) son unas líneas de código y de CSS, y así la portada no suma 47 kB más (ADR-02: antes, la alternativa nativa).

## 4. Fases

Una rama y una PR por fase, a `develop`. Las fases 1 a 3 ganan el margen; la 4 se puede hacer en cualquier momento.

| Fase | Contenido | Aceptación |
|---|---|---|
| 1 | **Rutas en archivos aparte:** `lazy()` en `App.tsx` salvo la portada, con `Suspense` y `PageLoader`. Incluye los gráficos fuera del JS inicial (animations.md, 2.1) | Hecha el 24 dic.: de 733 a 357 kB gzip; E2E en verde. El objetivo de ≤ 320 kB no se alcanza sin la fase 2: React, MUI, el router e i18next son unos 190 kB y las traducciones (español e inglés) unos 165 |
| 2 | **El inglés bajo demanda** | Hecha el 24 dic.: de 357 a 279 kB gzip (el inglés, 78 aparte). Para llegar a 240, partir también el español (la portada aparte del resto), si hace falta tras medir |
| 3 | **«Reducir movimiento» en toda la app** (animations.md, 2.2 y 2.5): `motion` en el tema de MUI y la media query en las transiciones propias | Hecha el 24 dic.: E2E `reduced-motion.spec.ts` (Inicio, Categorías, Vida social, Mi perfil y entrevista, sin nada animado) |
| 4 | **Radar «antes y ahora»** (RF-15, confirmado el 21 dic.; hecho el 25 dic., comparando con la primera nota de cada categoría) | Sin rojo ni verde (RN-04); una categoría sin nota anterior no se dibuja como 0; legible en móvil con 12 categorías |
| 5 | **Portada, base en CSS:** línea de luz, entrada del título y degradado en su propia capa | Hecha el 28 dic.: 0 kB de JS más; la línea va debajo del degradado (contraste igual que hoy); E2E con «reducir movimiento» (encendida y quieta, nada animado). La posición de la línea se mide en cada imagen (`HERO_SEAM` en `Landing.tsx`): si cambia la imagen, se vuelve a medir |
| 6 | **El cristal del espejo en Three.js**, sin GSAP: un plano sobre el espejo de la imagen, con la misma imagen de textura; brillo y onda alrededor del puntero | Prototipo del 28 dic., con lluvia en el ventanal desde el 29 (imagen definitiva, medidas en `HERO_MIRROR`), en revisión con el autor: 138 kB gzip en su propio archivo (`MirrorCanvas`); se carga al primer movimiento del ratón, porque su primera ejecución bloquea 115-196 ms (CPU 4× más lenta) y así una visita sin ratón (Lighthouse) no la pide; quieto, 0 píxeles de diferencia con la foto y sin dibujar; si su archivo no llega, se queda la foto. E2E: no se descarga en móvil ni con «reducir movimiento» |
| 7 | **Cruzar el espejo al bajar** y «Cómo funciona» por palabras | Hecha el 29 dic., en revisión con el autor. Un tramo de 4 pantallas entre las dos partes (`TUNNEL` en `tunnelGeometry.ts`), solo donde se ve la escena de la fase 6: la cámara se acerca al espejo y atraviesa sus reflejos (cada uno, la sala alrededor del espejo, más pequeña; lo cruzado se apaga), con tres pensamientos de prueba en bocadillos repartidos por la pantalla, cada uno anclado a un reflejo y con la punta hacia la cabeza de la figura más cercana (`complaints` de cada encuadre, `complaintGaze`; textos en `landing.quejas`, solo dentro del túnel). Dos encuadres (`TUNNEL_FRAMES`), uno por imagen de la primera parte, elegidos con el mismo punto de corte que `FixedBackdrop` (`sm`): el del móvil sale del de escritorio (su imagen es la ancha al 98 % y recortada desde x = 422, medido), con los bocadillos más cerca del centro, en dos líneas si hace falta y el de la derecha abierto hacia la izquierda. La capa del túnel mide `100vh`, como el fondo de la primera parte, y la escena toma su tamaño de ella, no de la ventana: en el móvil, la ventana cambia al esconderse la barra del navegador. Sonido opcional, apagado al entrar (`SoundToggle`): un ambiente de piano en bucle con Web Audio (`tunel-ambiente.m4a`, 16 s cortados entre dos notas y fundidos en la unión; la etiqueta `audio` dejaba un hueco al repetir), todo el rato mientras esté activado; y la voz de cada pensamiento al aparecer su bocadillo, solo al bajar y una a la vez, apagada (`TUNNEL_VOICES_ON`) hasta tener las seis (hay una, «estrés» en español); al fondo se abre una luz cálida y un anillo descubre el amanecer, mientras sube la segunda parte, montada sobre la última pantalla del tramo y sin fondo propio. El dibujo sigue al desplazamiento con un suavizado (`FOLLOW_RATE`): la rueda del ratón baja a saltos de unos 100 px. Sin reproducción automática (propuesta del 29 dic., por confirmar): el desplazamiento es de quien lo hace; la flecha ya lo recorre sola. El primer fotograma es la foto con su velo y su línea de luz (1 nivel de diferencia de media, medido) y el último, la segunda imagen: no se nota dónde empieza ni dónde acaba. Lo mueve solo el desplazamiento, sin destellos. Three.js, compartido con la fase 6; el túnel, 2,9 kB gzip aparte, y se pide al primer gesto. La flecha parpadea suave (`mlm-nudge`) hasta que se pasa el ratón, se enfoca o se baja (WCAG 2.2.2), baja hasta 8 s y se para si la persona toca la rueda, una tecla o la pantalla. Decorativo (`aria-hidden`, nada que enfocar). E2E: con «reducir movimiento», sin tramo. Lighthouse de escritorio, pendiente |
| 8 | **Transición de la portada a «Crear cuenta»** con View Transitions (animations.md, 3.3) | Sin animación con «reducir movimiento» |

Después, lo que queda de animations.md: respiración guiada (3.1) y mapa de viajes (3.4).

## 5. Pruebas

- **Vitest:** la función que encaja la imagen en la escena igual que `cover` (vertical, horizontal y cuadrada), para que el canvas no «salte» sobre la imagen al aparecer; y `useMirrorAllowed`. El resto es visual: se prueba a mano.
- **Playwright** (amplía el E2E de la portada, sin recorrido nuevo): con `reducedMotion: "reduce"` no se piden los archivos de la escena ni hay `canvas`; sin la preferencia, el canvas tiene `aria-hidden="true"`; el orden del foco con Tab es el de hoy.
- **CLS:** el `PerformanceObserver` de ADR-07, apartado 8, en carga en frío y con la escena: 0.
- **Lighthouse móvil** con el comando de animations-v2, apartado 5.1, al cerrar las fases 1, 2, 6 y 7.
- **A mano:** iPhone y Android, 2 minutos con la portada abierta (batería y temperatura), modo de bajo consumo de iOS y la vuelta desde otra app (contexto WebGL perdido: debe quedar la imagen).

## 6. Riesgos

- **Transmisión en móvil:** el cristal con refracción pinta la escena dos veces. Si un móvil medio pasa de 8 ms por fotograma, en móvil se usa un material sin transmisión (un reflejo con la imagen como mapa de entorno) o el shader de animations-v2, apartado 4.2.
- **Tiempo bloqueado** al interpretar Three.js (apartado 1).
- **iOS:** canvas fijo dentro de `clip-path`, 30 fps en bajo consumo y contexto perdido al cambiar de app (animations-v2, apartado 9).
- **StrictMode:** en desarrollo el componente se monta dos veces; la escena se libera al desmontarse.
- **jsdom no tiene WebGL:** `MirrorScene` no pinta nada sin contexto, y los tests actuales no cambian.

## 7. Por decidir antes de las fases 5 a 8

El concepto vale, pero la portada depende de decisiones de diseño que aún no están tomadas. Se cierran antes de la fase 5, y este plan se ajusta con lo que salga.

- **Arquitectura de diseño y estilos (el rediseño):** tipografía, escala de espaciado, colores y cómo se reparte entre el tema de MUI y `skin.css`. Montar la portada antes del rediseño obligaría a rehacerla.
- **Páginas públicas de categoría** (informe SEO, 20 dic.): si lo general de cada página (qué es, ideas de ejemplo, vídeos) pasa a ser público, la portada deja de ser una página suelta y necesita **menú**: enlaces a las categorías, «Entrar» y «Crear cuenta», también en móvil. Nunca nada privado.
- **La doble portada con la cortina:** hoy son dos pantallas y la segunda tapa a la primera al bajar. Con «cruzar el espejo» la cortina se sustituye; falta decidir qué hay después (cómo funciona, las categorías, la privacidad) y cuántas secciones.
- **El resto de elementos:** qué cuenta cada sección, llamadas a la acción, pie de página, y qué se anima y qué no (como regla, solo la escena y las entradas de texto).
- **Prompt para el agente `creative-dev`:** cuando lo anterior esté decidido, uno acotado por fase (qué archivo, qué presupuesto, qué no tocar), no uno para toda la portada.

