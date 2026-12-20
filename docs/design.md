# Diseño de la interfaz

Reglas visuales de las páginas, para que todas se vean de la misma familia. Lo técnico (MUI, capas CSS, mobile-first, carga sin saltos) está en [ADR-07](architecture-decisions/07_UI.md); los colores de marca, en `PALETTE` (`shared/ui/theme.ts`). Aquí, cómo se usan.

## 1. Color

- Un solo color vivo: el acento (`secondary` en el tema, `ACCENT`). Marca lo que se puede pulsar o lo que está elegido: botones de acción, opciones marcadas, pestaña activa, bordes que destacan una tarjeta.
- Los fondos suaves se derivan del acento con `alpha()` (0,07 en reposo, 0,16 al pasar el ratón, 0,08 en cajas de consejo). Nunca un color inventado.
- Los colores con significado (puntuaciones, error, éxito, ámbar de «sin guardar», amarillo de las ideas) no son de marca y no se tocan.

## 2. Botones de opciones

Los que eligen una respuesta (chips y grupos de botones: «Tu familia», «Tu huella», «Tus hábitos»…):

- **Sin marcar:** fondo suave del acento y borde; nunca transparentes (decisión del autor, 20 dic. 2026).
- **Marcados:** rellenos de acento con texto blanco y, en los chips, un icono de check.
- Lo pone el tema (`MuiToggleButton`, `MuiChip` clicable y con contorno): no se repite en cada componente. Un `sx` propio solo si el fondo lo exige (sobre un vídeo, como «Medita ahora»).
- Un chip que se marca es un botón con `aria-pressed`.

## 3. Tarjetas y cajas

- **Tarjeta informativa** (`InfoCard`/`InfoCardList`): fondo blanco, borde fino y esquinas redondeadas; de 1 a 3 columnas según el ancho.
- **Tarjeta destacada:** la misma con el borde de arriba en acento (3 px). Para los bloques principales de una página (lo básico, lo que nunca le das a una IA).
- **Caja de aviso o consejo:** borde izquierdo de acento (4 px). Para un mensaje que hay que leer (líneas de ayuda, «tu ritual», límites de la IA).
- **Pestañas:** la activa, rellena de acento con texto blanco y sin indicador; el panel, con fondo blanco y borde.
- Los enlaces de fuera llevan el icono de «abrir en otra pestaña»; los teléfonos, el de teléfono y `tel:`.

## 4. Bloques de una página

- Cada bloque es un `LandingSection` (icono, título, entrada corta) con el mismo espacio arriba y abajo.
- Lo propio de la categoría va primero; si una pregunta decide lo de debajo («Tu situación», «Tu familia»), la pregunta va la primera.
- Al responder, `ChoiceFeedback` dice «Guardado» y qué ha cambiado, con un enlace que baja al bloque y lo resalta. En una categoría sensible sin activar no dice «Guardado»: pide activarla (`ActivateFirst`).
- Una nota de privacidad pequeña al pie de lo que se guarda.
- Al final de cada página, «Conectado con»: tarjetas-enlace con el icono de la categoría y el borde izquierdo de acento.

## 5. Imágenes, vídeo y música

- Cabecera de cada categoría: la hace el autor con ChatGPT, sin marcas ni logotipos, y la app dice que está generada con IA (ver la skill `imagenes-con-ia`).
- Banner de en medio: un vídeo en bucle sin sonido (Mixkit o Pexels, con licencia libre comprobada) o una imagen; no repite la escena de la cabecera.
- Canción opcional, alegre y tranquila, con licencia libre.
- Personas en las imágenes: se describen por rasgos visibles (pelo, barba, ropa, gesto), nunca por etiquetas.
