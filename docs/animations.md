# Animaciones y visualización: arreglos y mejoras

Análisis del 21 dic. 2026, sobre la rama `feature/admin-new-category-page`. Reglas que aplican: [ADR-07](architecture-decisions/07_UI.md) (capas CSS, móvil primero, carga sin saltos) y [diseño de la interfaz](design.md).

## 1. Conclusión

La app no necesita más librerías de animación: lo que hay es sobrio, casi todo CSS, y los gráficos ya respetan «reducir movimiento» y tienen tabla de datos. Lo que más aporta es corregir tres fallos: los gráficos se descargan en la portada, MUI ignora «reducir movimiento» y las páginas se abren a mitad. Después, unas pocas mejoras sin dependencias nuevas.

Cada dato lleva su origen:

- **[Medido]**: build de producción y Chromium con la API simulada y datos inventados. No se ha pasado Lighthouse ni se ha probado en un móvil real.
- **[Leído]**: en el código o en la documentación oficial.
- **[Estimado]**: sin comprobar.

### 1.1 Cuánto pesa el JavaScript inicial

Es un solo archivo de entrada, que se descarga entero en la portada: **720 kB con gzip** (2.271 kB sin comprimir) [Medido]. Reconstruyendo versiones anteriores con las dependencias de hoy [Medido]:

| Código | gzip | Sin comprimir | Qué cambió |
|---|---|---|---|
| Antes de UX-13 (`8645d79`, 16 oct.) | 321 kB | 1.045 kB | ECharts, en un archivo aparte de 172 kB |
| UX-13 (`45d3ca8`, 16 oct.) | 504 kB | 1.582 kB | ECharts entra en el inicial |
| Revisión de calidad (`c379a23`, 18 oct.) | 527 kB | 1.656 kB | |
| Hoy | 720 kB | 2.271 kB | Páginas de categoría: sobre todo código y traducciones |

Los 303 kB (989 kB sin comprimir) del [tablero](project-management/01_Backlog_MVP.md) y del [plan de V&V](requirements-analysis/04_Plan_Verificacion_Validacion.md), apartado 1.4, también son gzip y del archivo inicial. Se escribieron el 18 oct., pero no encajan con el código de ese día, sino con el de antes de UX-13: lo más probable es que se midieran antes [Estimado]. Están desfasados.

## 2. Arreglos

### 2.1 Los gráficos se descargan en la portada

- **Qué pasa:** Inicio carga ECharts en diferido ([Dashboard.tsx:28](../src/modules/panel/ui/home/Dashboard.tsx)), pero Resultados importa `ScoreBars` de forma normal ([ResultsPage.tsx:12](../src/modules/assessments/ui/ResultsPage.tsx)) y lo mete en el archivo inicial [Leído].
- **Cambio:** cargar `ScoreBars` con `lazy()` en `ResultsPage.tsx`, dentro de un `Suspense` que reserve la altura del gráfico (`barChartHeight`, importada de `barChartOption.ts`, que no carga ECharts).
- **Resultado:** el inicial baja de 720 a **538 kB** gzip, 182 kB menos [Medido, con solo ese `lazy`].
- **Cómo comprobarlo:** `npm run build` muestra ECharts en un archivo aparte; `tests/modules/assessments/ui/ResultsPage.test.tsx` sigue en verde.
- **Riesgos:** un salto al llegar el gráfico si no se reserva su altura. No sustituye a separar todas las pantallas, que sigue en el tablero.

### 2.2 MUI ignora «reducir movimiento»

- **Qué pasa:** en MUI 9 el valor por defecto de `motion.reducedMotion` es `"never"` y [theme.ts](../src/shared/ui/theme.ts) no lo cambia [Leído]. El fundido de «Volver arriba» se anima igual con la preferencia activada [Medido]. Afecta también a `Collapse`, `Grow`, `Slide`, `Skeleton` y la onda de los botones [Leído].
- **Cambio:** `motion: { reducedMotion: "system" }` en los dos temas, `theme` y `headerTheme`.
- **Resultado:** con la preferencia, el botón aparece de golpe; sin ella, todo sigue igual [Medido].
- **Cómo comprobarlo:** en Chrome, DevTools, Rendering, «prefers-reduced-motion: reduce»; bajar por una página de categoría y desplegar algo en la entrevista.
- **Riesgos:** el indicador de carga (`CircularProgress`) se queda quieto con la preferencia [Medido]. Conserva su nombre accesible, pero conviene verlo y, si parece bloqueado, añadir un texto «Cargando».

### 2.3 Las páginas se abren a mitad

- **Qué pasa:** al navegar se conserva el desplazamiento. En móvil, pulsar «Trabajo» con la lista en 775 px abre su página en 775 px, por debajo de la imagen de cabecera, que mide 560 [Medido]. Nada en `src/` lo reinicia [Leído].
- **Cambio:** en [App.tsx](../src/App.tsx), dentro del `BrowserRouter`, un componente pequeño con `useLayoutEffect` que haga `window.scrollTo(0, 0)` al cambiar `pathname`, salvo si la navegación es atrás o adelante (`useNavigationType() === "POP"`) o si la dirección lleva `#`.
- **Resultado:** la página se abre en 0 y Atrás vuelve a 775 px [Medido].
- **Cómo comprobarlo:** un E2E corto con ese recorrido (lista, página, Atrás). A mano, los enlaces con `#` de contactos, fechas importantes y las áreas de la IA.
- **Riesgos:** en Mi perfil también sube al cambiar de pestaña; decidir si se quiere. Falta probar los enlaces con `#`.

### 2.4 Respiración sin guía con «reducir movimiento»

- **Qué pasa:** el círculo se queda quieto ([BreathingCircle.tsx:27](../src/modules/categories/ui/landing/BreathingCircle.tsx)), pero el texto dice «sigue el círculo» (`meditar.respira`). La guía desaparece [Leído].
- **Cambio:** se resuelve con la mejora 3.1.

### 2.5 Transiciones propias sin alternativa reducida

- **Qué pasa:** el tema de MUI no cubre las transiciones escritas a mano en [Header.tsx](../src/shared/ui/components/Header.tsx) (141-148), [AccountPage.tsx:73](../src/modules/accounts/ui/AccountPage.tsx), [ExpandToggle.tsx:25](../src/modules/assessments/ui/interview/ExpandToggle.tsx) y [VideosSection.tsx:85](../src/modules/categories/ui/landing/VideosSection.tsx) [Leído]. Además, `Header` y `AccountPage` animan `font-size`, `min-height` y `width`, que obligan a recalcular la página.
- **Cambio:** `"@media (prefers-reduced-motion: reduce)": { transition: "none" }` en cada una. Cambiar las propiedades animadas, solo si se nota algún tirón: duran 150-200 ms.
- **Cómo comprobarlo:** igual que 2.2; en `Header`, bajar y subir por la página.
- **Riesgos:** ninguno relevante.

## 3. Mejoras

### 3.1 Respiración guiada con texto

**Hecho el 25 dic. 2026** (con 2.4).

- **Qué aporta:** dice «Coge aire» y «Suelta» en cada momento. Sirve a todo el mundo y arregla 2.4.
- **Archivos:** `BreathingCircle.tsx`, que comparten [MeditateNow.tsx](../src/modules/categories/ui/landing/MeditateNow.tsx) y [WellbeingSections.tsx](../src/modules/health/ui/WellbeingSections.tsx), y las traducciones es/en.
- **Cambio:** dos textos superpuestos que se alternan con `@keyframes` de `opacity`, con el ciclo del círculo (4 s y 6 s) y la misma pausa. Con «reducir movimiento», el círculo sigue quieto y el texto cambia de golpe (`steps`). Reescribir `meditar.respira` y `salud.respira.intro` para que no dependan de ver el círculo.
- **Coste:** casi 0 kB [Estimado].
- **Cómo comprobarlo:** cronometrar un ciclo, pausar y seguir, y repetir con «reducir movimiento».
- **Riesgos:** que el lector de pantalla repita el texto cada pocos segundos: los que alternan van con `aria-hidden` y la instrucción fija, aparte, explica el ritmo.

### 3.2 Radar «antes y ahora»

**Hecho el 25 dic. 2026** (confirmado el 21 dic.), ampliando [RF-15](user-stories/RF-15-radar-equilibrio.md). Se compara con la primera nota de cada categoría, no con una fecha: un eje sin nota anterior se dibujaría como 0.

- **Qué aporta:** ver de un vistazo qué ha cambiado en conjunto; hoy hay que comparar una tarjeta por categoría.
- **Archivos:** [balance/](../src/modules/assessments/ui/balance), [RadarChart/](../src/shared/ui/charts/RadarChart), `Dashboard.tsx` (ya tiene el historial, no hace falta otra llamada) y las traducciones.
- **Cambio:** un botón «Comparar» añade la forma anterior en línea discontinua gris, con la fecha escrita. La tabla «Ver datos» y la descripción incluyen las dos notas.
- **Coste:** alrededor de 1 kB; el radar de ECharts ya está [Estimado]. La forma ya cambia con suavidad al cambiar los datos [Medido].
- **Cómo comprobarlo:** test de la función que elige las notas anteriores (sin historial, con categorías nuevas); a mano, en móvil con 12 categorías.
- **Riesgos:** que se lea como un juicio (RN-04): sin rojo ni verde, sin «has empeorado». Una categoría sin nota anterior debe decirse, nunca dibujarse como 0. Dos formas en un radar pequeño pueden no leerse bien en móvil.

### 3.3 Transición entre páginas

- **Qué aporta:** continuidad al pasar de la lista a una categoría. Es estética: va después de lo demás.
- **Archivos:** [ProtectedRoute.tsx](../src/modules/accounts/ui/ProtectedRoute.tsx) (alrededor del `Outlet`) y [skin.css](../src/shared/ui/css/skin.css).
- **Cambio:** `<ViewTransition>` de React, con un fundido de unos 200 ms y sin animación con «reducir movimiento». Es la vía que documenta React Router para el modo de la app; su prop `viewTransition` está obsoleta [Leído].
- **Coste:** casi 0 kB, viene con React 19.3 [Estimado]. Sin soporte del navegador, se navega como ahora.
- **Cómo comprobarlo:** lista, categoría y Atrás, en Chrome, Safari y Firefox; volver a medir el CLS.
- **Riesgos:** no está prototipado. Atrás puede no animarse. Un gráfico que termina de cargar puede disparar un fundido de toda la página: limitarlo con `default="none"` y clases. Cada ruta monta su propia cabecera, que puede parpadear. Si da problemas, se deja: no es imprescindible.

### 3.4 Mapa de viajes

- **Qué aporta:** al añadir un viaje, el país pasa al color de visitado con un fundido y se ve dónde ha quedado.
- **Archivos:** [TripsMap.tsx](../src/modules/agenda/ui/trips/TripsMap.tsx) y `skin.css`.
- **Cambio:** una clase `mlm-` en el mapa y `transition: fill` de unos 400 ms en sus países, solo con `prefers-reduced-motion: no-preference`.
- **Coste:** casi 0 kB [Estimado].
- **Cómo comprobarlo:** añadir y borrar un viaje; pasar el ratón por el mapa.
- **Riesgos:** el mismo fundido se aplica al pasar el ratón y puede ir lento con muchos países a la vez. Si molesta, se quita.

## 4. Orden, por PR

Una rama y una PR por tarea, siempre a `develop`, después de cerrar `feature/admin-new-category-page`.

| PR | Contenido | Depende de |
|---|---|---|
| 1 | Gráficos fuera del archivo inicial (2.1) | |
| 2 | Las páginas se abren arriba (2.3) | |
| 3 | «Reducir movimiento» en toda la app (2.2 y 2.5) | |
| 4 | Respiración guiada (3.1 y 2.4) | |
| 5 | Transición entre páginas (3.3) | PR 2 y 3 |
| 6 | Mapa de viajes (3.4), opcional | |
| Hecho (25 dic.) | Radar «antes y ahora» (3.2) | — |

## 5. Descartado

- **Gráficos en 3D:** la perspectiva deforma los valores y se leen peor.
- **Globo 3D de viajes:** 132 kB gzip de Three.js, sin contar los países [Medido]; el mapa actual ya admite teclado, zoom y pulsar países.
- **GSAP:** 27 kB, 44 con ScrollTrigger [Medido]; no hay secuencias que lo pidan.
- **Motion:** unos 33 kB según su documentación; CSS y MUI bastan.
- **Bloques que aparecen al bajar:** en páginas tan largas, cansan y retrasan la lectura.
- **Parallax, partículas y fondos animados:** adorno que gasta batería y compite con el vídeo.
- **Confeti, rachas y contadores que suben:** convierten la nota en un premio (RN-04); fuera de lugar en Pareja, Salud y Espiritualidad, y en «Días sin» tras una recaída.
- **Migrar a Astro:** casi toda la app va tras el inicio de sesión; solo tendría sentido para las guías públicas del [informe SEO](informe-seo.md).

## 6. Fuentes

- [React Router: View Transitions](https://reactrouter.com/how-to/view-transitions)
- [React: ViewTransition](https://react.dev/reference/react/ViewTransition)
- [MUI: transiciones y movimiento reducido](https://mui.com/material-ui/transitions/)
- [web.dev: View Transitions, disponibles en los navegadores principales](https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available)
- [Motion: tamaño del paquete](https://motion.dev/docs/react-reduce-bundle-size)
