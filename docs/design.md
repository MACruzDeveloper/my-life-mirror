# Diseño de la interfaz

Reglas visuales de las páginas, para que todas se vean de la misma familia. Lo técnico (MUI, capas CSS, mobile-first, carga sin saltos) está en [ADR-07](architecture-decisions/07_UI.md); los tokens (colores, movimiento), en `shared/ui/theme.ts`; la fuente, en `shared/ui/fonts.ts`, y los anchos, en `shared/ui/layout.ts`. Aquí, cómo se usan. La auditoría que los originó, en [design-review.md](design-review.md).

## 1. Color

- Un solo color vivo: el acento (`secondary` en el tema, `ACCENT`). Marca lo que se puede pulsar o lo que está elegido: botones de acción, opciones marcadas, pestaña activa, bordes que destacan una tarjeta.
- El acento tiene una escala (`ACCENT_SCALE`, 50-950, en OKLCH). 600 (`ACCENT`) para rellenos con texto blanco; **700 (`ACCENT_TEXT`, `accent.text` en `sx`) para texto, enlaces y contornos** sobre fondos claros, porque el 600 se queda en 4,1:1 sobre el fondo de página. Los enlaces y botones `secondary` de contorno o de texto ya lo llevan desde el tema.
- Los fondos suaves se derivan del acento con `alpha()` (0,07 en reposo, 0,16 al pasar el ratón, 0,08 en cajas de consejo). Nunca un color inventado.
- Los grises salen de `NEUTRAL` (familia de Loblolly) o del tema (`divider`, `text.secondary`). Ningún hex en un componente.
- Los colores con significado (puntuaciones, error, éxito, ámbar de «sin guardar», amarillo de las ideas) no son de marca y no se tocan. Sus variantes (fondo, borde, texto) tienen nombre: `SEMANTIC` en el tema y `SCORE_BAND_COLORS` en `scoreBand.ts`.
- Todo par texto/fondo nuevo se añade a `tests/shared/ui/theme.test.ts`.

### 1.1 Formas, botones y foco

- **Sin esquinas redondeadas** (decisión del autor, 25 dic. 2026): `shape.borderRadius` es 0 en los dos temas, así que tarjetas, campos, botones y menús salen rectos. Las pastillas («← Categorías», «Imagen generada con IA», las bandas de puntuación) y los chips siguen redondos: una pastilla se escribe `borderRadius: "999px"`, porque un número lo multiplica el radio del tema (0).
- Botones planos, sin sombra (`disableElevation` en el tema). Cada botón distingue tres estados: en reposo, al pasar el ratón (más oscuro o con fondo suave) y al pulsarlo (más todavía). Lo pone el tema; un botón nuevo no lo repite.
- Sobre una foto o un vídeo, `variant="onImage"` (oscuro translúcido con borde claro; con `color="secondary"`, el acento translúcido).
- Sin mayúsculas, salvo el botón que envía un formulario (`type="submit"`: «Añadir», «Guardar», «Iniciar sesión»), que el tema pone en mayúsculas. No se escribe `textTransform` en cada botón.
- Todo lo que se pulsa enseña un anillo de foco de 2 px (acento 700; en la cabecera, `antiFlash`), y los botones de icono miden 44 px en pantallas táctiles. Lo pone el tema.
- Fuente: **Titillium Web** (25 dic. 2026), alojada en el proyecto, en 400, 600 y 700; nunca desde un CDN. «Medio» es 600 (no tiene 500): en `sx`, `fontWeight: "fontWeightMedium"` y no un número. El texto de las ideas, en Georgia (`FONT_QUOTE`).
- Una tarjeta que es un enlace lleva la clase `mlm-card-link`: al pasar el ratón o con el foco, borde en acento, sombra y 2 px hacia arriba, en un fundido de un segundo (sin moverse con «reducir movimiento»). Una que solo informa, quieta.
- **Dónde va cada estilo:** los valores (colores, tamaños, tipografía, estados) en el tema; el `sx`, solo para colocar con tokens; `css/skin.css`, para lo que el CSS hace mejor (`:has`, `prefers-reduced-motion`, efectos, la rejilla de Inicio). Los colores que necesite el CSS los publica `StyleProviders` como variables (`--mlm-accent-text`, `--mlm-accent-soft`).
- Anchos con `LAYOUT` (`page` 1100, `wide` 1440, `form` 440, `narrow` 560, `prose` 640), no escritos a mano.
- **Espaciado en rem** (28 dic. 2026): la escala del tema (`p: 2`, `gap: 1`…) va en rem, medio rem por paso (8 px con la letra por defecto), así que los márgenes crecen con el tamaño de letra que cada persona elige en su navegador, igual que el texto. Regla: el espacio entre bloques, con la escala del tema; el que va pegado al texto en el CSS propio, en `em`; los tamaños de letra, en rem. Bordes, sombras, anchos de imagen y los puntos de corte siguen en px. En la cabecera del móvil, el logo se corta con «…» antes que dejar fuera el menú.

### 1.2 Tipografía

La escala está en el tema (`TYPOGRAPHY`, `theme.ts`) y crece con la pantalla (`clamp()`, de 375 a 1280 px). **Ningún `fontSize` a mano** (25 dic. 2026): un texto usa una variante (`variant` o `typography` en `sx`); un icono, `fontSize="inherit" | "small" | "medium" | "large"`, o `xlarge`/`xxlarge` para los de ilustración; los gráficos, `CHART_FONT_SIZE` (ECharts dibuja en un canvas y necesita números). La variante es el aspecto; la etiqueta va en `component`:

| Variante | Tamaño | Para |
|---|---|---|
| `display` | 40 → 72 px, negrita | El titular de la portada y de cada cabecera de categoría (con `component="h1"`) |
| `h1` | 28 → 40 px, negrita | El título de cada página |
| `h2` | 22 → 28 px | El título de un bloque (`LandingSection`, «Tu equilibrio») |
| `h3` | 18 → 20 px | El título de una tarjeta, aunque su etiqueta sea `h2` (tarjetas de Categorías, de Inicio) |
| `subtitle2` | 15 px | El título de una tarjeta pequeña (`InfoCard`) |
| `stat` | 36 → 48 px, negrita | Una cifra grande: la nota, los días, un temporizador |
| `figure` | 72 → 192 px según el ancho de su contenedor, normal (400) | La cifra protagonista: la nota que se está eligiendo en la entrevista |
| `quote` | 18 → 21 px, Georgia | El texto de una idea |
| `body1` / `body2` / `caption` | 17 / 15 / 13 px | Texto, texto de tarjeta, notas |

h4-h6 se quedan como en MUI, para cifras y casos sueltos.

## 2. Botones de opciones

Los que eligen una respuesta (chips y grupos de botones: «Tu familia», «Tu huella», «Tus hábitos»…):

- **Sin marcar:** fondo suave del acento y borde; nunca transparentes (decisión del autor, 20 dic. 2026).
- **Marcados:** rellenos de acento con texto blanco y, en los chips, un icono de check.
- Lo pone el tema (`MuiToggleButton`, `MuiChip` clicable y con contorno): no se repite en cada componente. Un `sx` propio solo si el fondo lo exige (sobre un vídeo, como «Medita ahora»).
- Un chip que se marca es un botón con `aria-pressed`.

## 3. Tarjetas y cajas

- **Tarjeta informativa** (`InfoCard`/`InfoCardList`): fondo blanco, borde fino y esquinas rectas; de 1 a 3 columnas según el ancho.
- **Tarjeta destacada:** la misma con el borde de arriba en acento (3 px). Para los bloques principales de una página (lo básico, lo que nunca le das a una IA).
- **Caja de aviso o consejo:** borde izquierdo de acento (4 px). Para un mensaje que hay que leer (líneas de ayuda, «tu ritual», límites de la IA).
- **Pestañas:** la activa, rellena de acento con texto blanco y sin indicador; el panel, con fondo blanco y borde.
- Los enlaces de fuera llevan el icono de «abrir en otra pestaña»; los teléfonos, el de teléfono y `tel:`.

## 4. Bloques de una página

- Cada bloque es un `LandingSection` (icono, título, entrada corta de 640 px como mucho) con el mismo espacio arriba y abajo (`SECTION_SPACING`: 32 px en móvil, 48 en escritorio).
- Inicio, desde 900 px: rejilla «bento» (`mlm-bento` en `skin.css`), el radar a la izquierda y las ideas a la derecha; sin ideas, el radar ocupa todo.
- Lo propio de la categoría va primero; si una pregunta decide lo de debajo («Tu situación», «Tu familia»), la pregunta va la primera.
- Al responder, `ChoiceFeedback` dice «Guardado» y qué ha cambiado, con un enlace que baja al bloque y lo resalta. En una categoría sensible sin activar no dice «Guardado»: pide activarla (`ActivateFirst`).
- Una nota de privacidad pequeña al pie de lo que se guarda.
- Al final de cada página, «Conectado con»: tarjetas-enlace con el icono de la categoría y el borde izquierdo de acento.

## 5. Imágenes, vídeo y música

- Cabecera de cada categoría: la hace el autor con ChatGPT, sin marcas ni logotipos, y la app dice que está generada con IA (ver la skill `imagenes-con-ia`), sobre una pastilla oscura que se lee con cualquier foto.
- Banner de en medio: un vídeo en bucle sin sonido (Mixkit o Pexels, con licencia libre comprobada) o una imagen; no repite la escena de la cabecera. Su frase, con velo y en peso normal (el fino no se leía).
- Canción opcional, alegre y tranquila, con licencia libre.
- Personas en las imágenes: se describen por rasgos visibles (pelo, barba, ropa, gesto), nunca por etiquetas.
