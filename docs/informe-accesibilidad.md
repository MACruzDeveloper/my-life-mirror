# Informe de accesibilidad

Auditoría del 26 dic. 2026, sobre la app en local (`npm run dev:local`), en escritorio (1280 × 800) y móvil (iPhone 13), sin sesión, con la cuenta de prueba y con la de administración. Objetivo: WCAG 2.2, nivel AA.

## Cómo se hizo

- **axe-core** (con Playwright) en 23 pantallas por tamaño: las públicas, las de la cuenta de prueba (inicio, categorías, salud, pareja, finanzas, espiritualidad, perfil, entrevista, resultados, calendario, datos) y el panel.
- **Lighthouse**, solo la categoría de accesibilidad, en las páginas públicas.
- **Teclado:** recorrido con el tabulador por la portada y una página de categoría, menú móvil de la cabecera, «Saltar al contenido».
- **Nombres accesibles:** todos los enlaces y botones con `aria-label` cuyo texto visible no forma parte del nombre.
- **Contraste sobre imagen:** captura con el texto oculto y contraste del blanco contra los píxeles reales que hay debajo (axe no lo sabe medir sobre una imagen).

Las herramientas se instalaron aparte, no en el proyecto. Para repetirlo, lo mismo: axe y Lighthouse sobre `dev:local`.

## Resultado

De 128 avisos de axe se pasa a 2, los del contraste de la portada (abajo). Lighthouse: 100 en todas las páginas públicas salvo la portada (95, por el mismo contraste).

### Corregido

| Qué | Dónde | Regla |
|---|---|---|
| Ninguna pantalla tenía `main`: el lector de pantalla no podía saltar al contenido y axe marcaba todo el texto «fuera de una región». Ahora `ProtectedLayout` y `PublicLayout` envuelven la pantalla en `main` (la página de ayuda tenía uno propio, que se quita para no anidarlos). | Todas | 1.3.1, buena práctica |
| «Saltar al contenido»: el primer Tab lo muestra arriba a la izquierda y lleva al `main` (`SkipLink`). | Todas | 2.4.1 |
| El selector de idioma se anunciaba «Español» / «English» y se ve «ES» / «EN»: quien usa control por voz dice lo que ve. Ahora «ES, Español» y «EN, English». | Cabecera | 2.5.3 |
| Los enlaces a Google Maps («Buscar cerca de ti», «Clases cerca de ti»…) tenían un nombre que no empezaba por su texto. Ahora: «Buscar cerca de ti: «farmacia» en Google Maps (se abre en una pestaña nueva)». Una sola clave, `comun.buscarEnMaps`, en vez de tres iguales. | Salud, Pareja, Familia, Formación, Vida social, Aventura | 2.5.3 |
| El botón del menú del perfil en móvil se ve con la sección («Entrevista») y se anunciaba «Menú de mi perfil». Ahora «Entrevista, menú de mi perfil». | Perfil (móvil) | 2.5.3 |
| Los botones de zoom del mapa de viajes decían «Zoom in» / «Zoom out» también en español (vienen de Leaflet). Ahora en el idioma de la app. | Aventura | RNF-10 |
| La entrevista empezaba con títulos de tercer nivel (los desplegables de categorías) antes del primero de segundo. Ahora son de segundo nivel. | Entrevista | 1.3.1 |
| Los enlaces que abren otra pestaña lo avisaban solo con un icono (oculto al lector de pantalla) o sin nada. Ahora su nombre acaba en «(se abre en una pestaña nueva)»: un texto oculto a la vista (`NewTabNotice`) o, si el enlace ya tiene `aria-label`, dentro de él. Sin `title`: solo lo ve quien usa ratón. | Salud, Pareja, Trabajo, Tecnología, Voluntariado, Aventura, Entrevista, Ayuda, Sobre el proyecto, vídeos del panel | 3.2.5 (AAA), buena práctica |

### Bien, sin cambios

- Foco visible en todo lo que se recorre con el teclado, en orden lógico.
- El menú móvil: el foco entra al abrirlo y vuelve al botón con Escape.
- Las ventanas (`Dialog` de MUI) atrapan el foco y lo devuelven al cerrar; no se probó a mano en esta pasada.
- Títulos en orden en el resto de pantallas; textos alternativos e iconos decorativos ocultos.

### Aceptado: contraste de la portada

El texto blanco va sobre la imagen, con una capa oscura que es ligera en el centro (`OVERLAY` en `Landing.tsx`). Medido sobre los píxeles reales, en la zona más clara (el haz de luz y la ropa blanca):

| Texto | Necesita | Peor caso | 95 % del texto |
|---|---|---|---|
| «Escuchar la presentación» (pequeño) | 4,5:1 | 2,3:1 | 3,4–3,7:1 |
| El lema (grande) | 3:1 | 2,9:1 | 5,4–5,6:1 |
| La frase de debajo | 4,5:1 | 3,8:1 | 7,9–8,8:1 |

Solo «Escuchar la presentación» falla de verdad; el lema y la frase bajan del mínimo únicamente sobre el haz, una franja estrecha. El autor decide dejarlo así (26 dic. 2026): se priorizan la imagen y el diseño de la portada. Es la única excepción a AA conocida, y la causa de los 2 avisos de axe y del 95 de Lighthouse en la portada. Si se quiere arreglar, por orden de cambio visual: una pastilla oscura translúcida solo detrás del botón, oscurecer la capa en la franja central (de 0,3 a unos 0,45) o una sombra en el texto (descartada hoy por el autor). Un `aria-label` o un `title` no arreglan nada: el contraste es un problema de lo que se ve, y el botón ya tiene un nombre correcto, su texto visible.

## Nivel objetivo

WCAG 2.1 AA, el de la norma europea EN 301 549 que piden la directiva del sector público (RD 1112/2018 en España) y la Ley Europea de Accesibilidad (Ley 11/2023, desde el 28 jun. 2025). Hoy no obliga a este proyecto (no es del sector público, y las microempresas quedan fuera de las obligaciones de servicios de la ley europea), pero AA es el listón razonable y la app está casi en él. AAA completo no se busca: algunos de sus criterios no son alcanzables en todo tipo de contenido.

## Pendiente

- **Lector de pantalla real** (VoiceOver en Mac y en iPhone): las pruebas automáticas comprueban nombres, roles y estructura, no cómo suena. Un recorrido de unos minutos por portada → registro → entrevista → una categoría → una idea, escuchando si todo se entiende y en qué orden.
- **Ventanas con el teclado:** abrir una idea, recorrerla con Tab y cerrarla con Escape.
- **Gráficos:** tienen «Ver datos» con la tabla; comprobar con VoiceOver que la descripción se lee.
