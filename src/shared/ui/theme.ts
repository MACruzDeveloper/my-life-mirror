import { alpha, createTheme } from "@mui/material/styles";
import type React from "react";
import { FONT, FONT_QUOTE } from "./fonts";

/**
 * La paleta de la app, "Black Mirror" (elegida por el autor, 14 oct. 2026;
 * sustituye a la del 12 oct.): cinco tonos, del negro azulado al blanco frío.
 * Son los únicos colores "de marca"; los demás que aparecen en la app son
 * derivados de estos (más claros o más oscuros) o colores con significado, que
 * no se tocan: rojo, naranja, ámbar y verde de las puntuaciones, los avisos de
 * error y de éxito, y el amarillo que destaca las ideas (UX-02).
 */
export const PALETTE = {
  /** Midnight Black: el texto. */
  midnight: "#00020C",
  /** Anti-Flash White: el texto claro sobre la cabecera y los botones oscuros. */
  antiFlash: "#F3F1F4",
  /** Linen: el fondo de las páginas (1 ene. 2027), cálido y más claro que Anti-Flash; con el blanco de las tarjetas se distingue sin línea. */
  linen: "#FAF6F0",
  /** Loblolly: bordes, separadores y tierras del mapa. */
  loblolly: "#BBC9D2",
  /** Country Blue: el color vivo (acento). */
  countryBlue: "#6B9EA8",
  /** Rich Black: la cabecera y los botones principales. */
  richBlack: "#001312",
} as const;

/**
 * El acento para líneas y superficies (gráficos y países visitados): Country Blue un punto más oscuro, para llegar a 3:1 sobre blanco
 * (los elementos gráficos lo necesitan; el tono tal cual se queda en 2,9:1).
 */
export const CHART_ACCENT = "#5F929C";

/**
 * Tamaños de letra de los gráficos (px). ECharts dibuja en un canvas y no lee el
 * tema ni el CSS: necesita números. 12 px como mínimo en los ejes (docs/design-review.md);
 * 11 solo en el gráfico compacto, donde no cabe más.
 */
export const CHART_FONT_SIZE = { axis: 12, axisCompact: 11, label: 13 } as const;

/**
 * La escala del acento (docs/design-review.md): Country Blue en OKLCH (matiz
 * 211,5°, croma 0,056) con pasos de luminosidad uniformes. Se escribe en hex
 * porque `alpha()` y `darken()` de MUI no leen OKLCH.
 * - 100-200: fondos suaves; 300: bordes de opciones.
 * - 600 (`ACCENT`): rellenos con texto blanco encima.
 * - 700 (`ACCENT_TEXT`): el acento como texto, enlace, contorno o foco sobre fondos claros.
 * - 800: hover de los rellenos; 900: «guardada hoy» en la entrevista.
 */
export const ACCENT_SCALE = {
  50: "#EEF9FB",
  100: "#DEF1F5",
  200: "#C4E1E7",
  300: "#A0C9D2",
  400: "#7DB0BA",
  500: "#6396A0",
  600: "#4A7C86",
  700: "#37636B",
  800: "#254A51",
  900: "#163338",
  950: "#091E22",
} as const;

/**
 * Country Blue oscurecido para lo que lleva texto blanco encima (botones de
 * acción, chips elegidos): contraste AA (4,6:1). Es `secondary` en el tema.
 */
export const ACCENT = ACCENT_SCALE[600];

/**
 * El acento como texto o contorno: el 600 se queda en 4,1:1 sobre el fondo de
 * página; el 700 llega a 5,9:1 (6,7:1 sobre blanco). Lo ponen el tema
 * (enlaces y botones `secondary` de contorno o de texto) y el anillo de foco.
 */
export const ACCENT_TEXT = ACCENT_SCALE[700];

/**
 * Rich Black un punto más claro, para que un botón negro cambie al pasar el ratón
 * (`HOVER`, también el papel de la cabecera) y al pulsarlo (`ACTIVE`).
 */
export const RICH_BLACK_HOVER = "#0E2523";
export const RICH_BLACK_ACTIVE = "#1F3232";

/** Un tinte muy claro de Loblolly: fondos de bloques que se distinguen del de la página. */
export const PALE_TINT = "#E4EAEE";

/** Bordes de tarjetas y separadores: Loblolly aclarado, suave. */
const SOFT_BORDER = "#DCE3E8";

/**
 * Los grises, de la familia de Loblolly (matiz 236°). Ningún gris en hex dentro
 * de un componente: si hace falta uno, sale de aquí o del tema (`divider`,
 * `text.secondary`, `background.*`).
 * - 50: fondo de un bloque apagado, más claro que la página.
 * - 100: burbuja propia del chat, fondos de lista.
 * - 200: rejilla de los gráficos.
 * - 300: bordes de campos y botones en reposo.
 * - 500: iconos y bordes que tienen que verse (3,6:1 sobre blanco).
 */
export const NEUTRAL = { 50: "#F8F7F9", 100: "#ECF1F4", 200: "#E1E7EB", 300: "#D0D9DE", 500: "#7B8891" } as const;

/**
 * Colores con significado: no son de marca y no cambian con la paleta (las
 * bandas de puntuación viven en `assessments/ui/scoreBand.ts`). Aquí solo se
 * nombran sus variantes, sin cambiar el color base.
 * - `idea`: el amarillo que destaca las ideas (UX-02). `bg`, el botón; `bgSoft`, un bloque.
 * - `unsaved`: el ámbar de «sin guardar». Como punto va siempre con su texto al
 *   lado (1,9:1 sobre blanco); como texto o borde, `text`.
 */
export const SEMANTIC = {
  idea: { bg: "#FFF6D6", bgSoft: "#FFFBEB", border: "#F1D98A", text: "#6B4E00", hover: "#FDEFBE" },
  unsaved: { main: "#E8B54D", bg: "#FFF8E5", text: "#8A5A00" },
} as const;

/**
 * Duraciones (ms) y curvas del movimiento de la interfaz, coherentes con
 * docs/animations.md: 150-300 ms en la interfaz; 700 ms para lo que se revela.
 * Solo se animan `opacity`, `transform` y colores. Con «reducir movimiento»,
 * lo que pasa por `theme.transitions` se queda quieto (`motion` del tema).
 */
export const MOTION = {
  // `scroll`: un desplazamiento de pantalla entera (la flecha de la portada), despacio para que se vea el paralaje.
  duration: { instant: 100, short: 150, base: 200, enter: 300, reveal: 700, scroll: 1600 },
  easing: { standard: "cubic-bezier(0.2, 0, 0, 1)", emphasized: "cubic-bezier(0.2, 0.7, 0.2, 1)", exit: "cubic-bezier(0.4, 0, 1, 1)" },
} as const;

const TRANSITIONS = {
  easing: { easeInOut: MOTION.easing.standard, easeOut: MOTION.easing.emphasized, easeIn: MOTION.easing.exit, sharp: MOTION.easing.standard },
  duration: { shortest: MOTION.duration.instant, shorter: MOTION.duration.short, short: MOTION.duration.base, standard: MOTION.duration.base, complex: MOTION.duration.enter, enteringScreen: MOTION.duration.enter, leavingScreen: MOTION.duration.base },
};

/** El anillo de foco de todo lo que se pulsa: 2 px separado 2 px, visible sobre cualquier relleno. */
const focusRing = (color: string) => ({ "&.Mui-focusVisible": { outline: `2px solid ${color}`, outlineOffset: 2 } });

/** Botones planos, como los bloques. Sin mayúsculas, salvo el que envía un formulario («Añadir», «Guardar», «Iniciar sesión»). */
const buttonDefaults = { disableElevation: true } as const;
const SUBMIT_IN_CAPITALS = { props: { type: "submit" }, style: { textTransform: "uppercase" } } as const;

/**
 * Los botones con fondo o contorno crecen un poco al pasar el ratón, con un fundido lento del fondo; al
 * pulsarlos vuelven a su tamaño. Los de texto no (menús, enlaces). Solo en el tema claro: en la cabecera,
 * el menú tiene su propia transición (skin.css). Con «reducir movimiento», solo cambia el color, de golpe.
 */
const BUTTON_MOTION = (variant: "contained" | "outlined" | "onImage") => ({
  props: { variant },
  style: {
    "@media (prefers-reduced-motion: no-preference)": {
      transition: `background-color 400ms ${MOTION.easing.standard}, border-color 400ms ${MOTION.easing.standard}, transform 400ms ${MOTION.easing.emphasized}`,
      "&:hover": { transform: "scale(1.05)" },
      "&:active": { transform: "scale(1)" },
    },
  },
});

/** Lo común a los dos temas: foco visible, áreas táctiles y botones planos. */
const sharedComponents = (focusColor: string) => ({
  // Dos tamaños más para iconos de ilustración (miniaturas, reproducir sobre un vídeo); en el texto, `inherit` o `small`.
  MuiSvgIcon: { styleOverrides: { root: { variants: [{ props: { fontSize: "xlarge" as const }, style: { fontSize: "3rem" } }, { props: { fontSize: "xxlarge" as const }, style: { fontSize: "4rem" } }] } } },
  MuiButtonBase: { styleOverrides: { root: focusRing(focusColor) } },
  // En un menú o una lista el anillo va por dentro: por fuera lo corta el borde del menú.
  MuiMenuItem: { styleOverrides: { root: { "&.Mui-focusVisible": { outlineOffset: -2 } } } },
  MuiListItemButton: { styleOverrides: { root: { "&.Mui-focusVisible": { outlineOffset: -2 } } } },
  // Los botones de icono pequeños miden 34 px: en pantallas táctiles, 44 como mínimo, sin cambiar el icono.
  MuiIconButton: { styleOverrides: { root: { "@media (pointer: coarse)": { minWidth: 44, minHeight: 44 } } } },
  MuiButton: { defaultProps: buttonDefaults, styleOverrides: { root: { variants: [SUBMIT_IN_CAPITALS] } } },
});

/**
 * Un tamaño que crece con la pantalla, de `min` rem en 375 px a `max` rem en 1280 px
 * (`clamp()` con rem + vw: respeta el tamaño de letra que elija la persona).
 */
export function fluid(min: number, max: number) {
  const slope = (max - min) / ((1280 - 375) / 16);
  const base = min - slope * (375 / 16);
  return `clamp(${min}rem, ${base.toFixed(4)}rem + ${(slope * 100).toFixed(4)}vw, ${max}rem)`;
}

/**
 * El tamaño de `figure`: crece con el ancho de su contenedor (`container-type: inline-size`), no con el de la
 * pantalla, y solo hasta donde quepa junto a la escala del 1 al 10 (unos 26 rem): de 72 a 192 px. Se exporta
 * para que el componente reserve ese mismo ancho.
 * Sus cifras van muy juntas (−0,08 em); como ese espaciado se aplica también tras la última, un relleno igual a
 * la derecha la devuelve a su margen.
 */
export const FIGURE_SIZE = "clamp(4.5rem, 100cqi - 26rem, 12rem)";

/**
 * Los títulos de página (`h1` y `display`) entran de izquierda a derecha al llegar. La animación
 * (`mlm-rise`) está en skin.css; con «reducir movimiento», aparecen quietos.
 */
const TITLE_ENTRANCE = {
  "@media (prefers-reduced-motion: no-preference)": { animation: `mlm-rise 900ms ${MOTION.easing.emphasized} both` },
} as const;

/**
 * La fuente (`fonts.ts`) y la escala (docs/design.md, apartado 1.2). La jerarquía es fija:
 * - `display`: el titular de la portada y de cada cabecera de categoría.
 * - `h1`: el título de cada página. `h2`: el de un bloque. `h3`: el de una tarjeta.
 * - `subtitle2`: el de una tarjeta pequeña (`InfoCard`). h4-h6 se quedan como en MUI (casos sueltos).
 * - `stat`: una cifra grande (la nota de una categoría, los días, un temporizador).
 * - `figure`: una cifra protagonista, a tamaño de cartel (la nota que se está eligiendo en la entrevista).
 * - `quote`: el texto de una idea, con voz propia (`FONT_QUOTE`).
 * - `bubble`: un pensamiento en un bocadillo (el túnel de la portada): pequeño y con las líneas juntas.
 * - `compact`: el texto de una lista densa (los avisos de la campana): como `body2`, con las líneas más juntas.
 * La etiqueta HTML va aparte, en `component`: la variante es solo el aspecto.
 */
const TYPOGRAPHY = {
  fontFamily: FONT.family,
  fontWeightLight: FONT.weights.light,
  fontWeightRegular: FONT.weights.regular,
  fontWeightMedium: FONT.weights.medium,
  fontWeightBold: FONT.weights.bold,
  display: { fontFamily: FONT.family, fontSize: fluid(2.5, 4.5), lineHeight: 0.9, letterSpacing: "-0.02em", fontWeight: FONT.weights.bold, ...TITLE_ENTRANCE },
  h1: { fontSize: fluid(1.75, 2.5), lineHeight: 1.15, letterSpacing: "-0.01em", fontWeight: FONT.weights.bold, ...TITLE_ENTRANCE },
  h2: { fontSize: fluid(1.375, 1.75), lineHeight: 1.25, letterSpacing: "0", fontWeight: FONT.weights.medium },
  h3: { fontSize: fluid(1.125, 1.25), lineHeight: 1.35, letterSpacing: "0", fontWeight: FONT.weights.medium },
  subtitle1: { fontSize: "1rem", lineHeight: 1.5 },
  subtitle2: { fontSize: "0.9375rem", lineHeight: 1.5, fontWeight: FONT.weights.medium },
  stat: { fontFamily: FONT.family, fontSize: fluid(2.25, 3), lineHeight: 1, fontWeight: FONT.weights.bold, fontVariantNumeric: "tabular-nums" },
  figure: { fontFamily: FONT.family, fontSize: FIGURE_SIZE, lineHeight: 1, letterSpacing: "-0.08em", paddingRight: "0.08em", fontWeight: FONT.weights.regular, fontVariantNumeric: "tabular-nums" },
  quote: { fontFamily: FONT_QUOTE, fontSize: fluid(1.125, 1.3), lineHeight: 1.4 },
  bubble: { fontSize: "0.875rem", letterSpacing: FONT.body.letterSpacing, lineHeight: 1.25 },
  compact: { fontSize: "0.9375rem", letterSpacing: FONT.body.letterSpacing, lineHeight: 1.35 },
  body1: { ...FONT.body, lineHeight: 1.6 },
  body2: { fontSize: "0.9375rem", letterSpacing: FONT.body.letterSpacing, lineHeight: 1.55 },
  caption: { fontSize: "0.8125rem", lineHeight: 1.45, letterSpacing: "0.01em" },
  overline: { fontSize: "0.8125rem", lineHeight: 1.4, letterSpacing: "0.06em", fontWeight: FONT.weights.medium },
  button: { fontSize: "0.9375rem", letterSpacing: "0.01em", textTransform: "none", fontWeight: FONT.weights.medium },
} as const;

declare module "@mui/material/styles" {
  interface TypographyVariants {
    display: React.CSSProperties;
    stat: React.CSSProperties;
    figure: React.CSSProperties;
    quote: React.CSSProperties;
    bubble: React.CSSProperties;
    compact: React.CSSProperties;
  }
  interface TypographyVariantsOptions {
    display?: React.CSSProperties;
    stat?: React.CSSProperties;
    figure?: React.CSSProperties;
    quote?: React.CSSProperties;
    bubble?: React.CSSProperties;
    compact?: React.CSSProperties;
  }
  interface Palette {
    accent: typeof ACCENT_SCALE & { text: string };
  }
  interface PaletteOptions {
    accent?: typeof ACCENT_SCALE & { text: string };
  }
}

/**
 * Texto secundario: un gris azulado oscuro de la familia de Loblolly y Country
 * Blue, con contraste AA sobre el fondo y sobre blanco (6,7:1 sobre blanco).
 */
export const TEXT_SECONDARY = "#4A5A63";

/**
 * Tema explícito en modo claro. Sin esto (y sin ThemeProvider/CssBaseline
 * en main.tsx), el `color-scheme: light` de index.css y los componentes de
 * MUI podían quedar desincronizados con el modo oscuro del navegador.
 */
/**
 * La escala de espaciado (`p: 2`, `gap: 1`…), en rem y no en px: medio rem por
 * paso (8 px con la letra por defecto). Así los márgenes crecen con el tamaño de
 * letra que cada persona elige en su navegador, como el texto (WCAG 1.4.4).
 * Bordes, sombras y anchos de imagen siguen en px.
 */
const SPACING = (factor: number) => `${factor * 0.5}rem`;

export const theme = createTheme({
  spacing: SPACING,
  // Fundidos, despliegues y la onda de los botones, quietos con «reducir movimiento» (MUI 9 lo trae en "never").
  motion: { reducedMotion: "system" },
  transitions: TRANSITIONS,
  // Sin esquinas redondeadas (decisión del autor, 25 dic. 2026); las pastillas (999) siguen siendo pastillas.
  shape: { borderRadius: 0 },
  typography: TYPOGRAPHY,
  palette: {
    mode: "light",
    primary: { main: PALETTE.richBlack, contrastText: PALETTE.antiFlash },
    secondary: { main: ACCENT, dark: ACCENT_SCALE[800], light: ACCENT_SCALE[300], contrastText: "#FFFFFF" },
    accent: { ...ACCENT_SCALE, text: ACCENT_TEXT },
    text: { primary: PALETTE.midnight, secondary: TEXT_SECONDARY },
    background: { default: PALETTE.linen, paper: "#FFFFFF" },
    divider: SOFT_BORDER,
  },
  components: {
    ...sharedComponents(ACCENT_TEXT),
    // El acento como texto, siempre en 700: enlaces y botones de contorno o de texto.
    MuiLink: { styleOverrides: { root: { variants: [{ props: { color: "secondary" }, style: { color: ACCENT_TEXT } }] } } },
    MuiButton: {
      defaultProps: buttonDefaults,
      styleOverrides: {
        root: {
          variants: [
            SUBMIT_IN_CAPITALS,
            // Cada botón tiene tres estados que se distinguen: en reposo, al pasar el ratón y al pulsarlo.
            { props: { variant: "contained", color: "primary" }, style: { "&:hover": { backgroundColor: RICH_BLACK_HOVER }, "&:active": { backgroundColor: RICH_BLACK_ACTIVE } } },
            { props: { variant: "contained", color: "secondary" }, style: { "&:hover": { backgroundColor: ACCENT_SCALE[700] }, "&:active": { backgroundColor: ACCENT_SCALE[800] } } },
            {
              props: { variant: "outlined", color: "secondary" },
              style: { color: ACCENT_TEXT, borderColor: ACCENT_TEXT, "&:hover": { backgroundColor: alpha(ACCENT, 0.1) }, "&:active": { backgroundColor: alpha(ACCENT, 0.2) } },
            },
            { props: { variant: "text", color: "secondary" }, style: { color: ACCENT_TEXT, "&:hover": { backgroundColor: alpha(ACCENT, 0.1) }, "&:active": { backgroundColor: alpha(ACCENT, 0.2) } } },
            { props: { variant: "outlined", color: "primary" }, style: { "&:hover": { backgroundColor: alpha(PALETTE.richBlack, 0.06) }, "&:active": { backgroundColor: alpha(PALETTE.richBlack, 0.12) } } },
            // Sobre una foto o un vídeo (portada, cabecera de categoría): oscuro translúcido con borde claro, legible con cualquier imagen.
            {
              props: { variant: "onImage" },
              style: {
                color: PALETTE.antiFlash,
                backgroundColor: alpha(PALETTE.richBlack, 0.55),
                border: `1px solid ${alpha(PALETTE.antiFlash, 0.28)}`,
                "&:hover": { backgroundColor: alpha(PALETTE.richBlack, 0.75) },
                "&:active": { backgroundColor: alpha(PALETTE.richBlack, 0.9) },
              },
            },
            BUTTON_MOTION("contained"),
            BUTTON_MOTION("outlined"),
            BUTTON_MOTION("onImage"),
            // La acción destacada sobre la imagen («Crear cuenta»): el acento translúcido. Sin borde visible (transparente,
            // con el fondo debajo): el claro sobre el acento parecía otro tamaño junto al botón oscuro, aunque miden lo mismo.
            {
              props: { variant: "onImage", color: "secondary" },
              style: { borderColor: "transparent", backgroundColor: alpha(PALETTE.countryBlue, 0.55), "&:hover": { backgroundColor: alpha(PALETTE.countryBlue, 0.75) }, "&:active": { backgroundColor: alpha(ACCENT, 0.9) } },
            },
          ],
        },
      },
    },
    // Los botones de opciones (docs/design.md): sin marcar, con un fondo suave del acento (no transparentes);
    // marcados, rellenos de acento con texto blanco, como las pestañas. Un `sx` propio sigue ganando (MeditateNow, sobre el vídeo).
    MuiToggleButton: {
      styleOverrides: {
        root: {
          backgroundColor: alpha(ACCENT, 0.07),
          color: PALETTE.midnight,
          "&:hover": { backgroundColor: alpha(ACCENT, 0.16) },
          "&.Mui-selected, &.Mui-selected:hover": { backgroundColor: ACCENT, color: "#FFFFFF" },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          "&.MuiChip-clickable.MuiChip-outlined.MuiChip-colorDefault": { backgroundColor: alpha(ACCENT, 0.07), "&:hover": { backgroundColor: alpha(ACCENT, 0.16) } },
        },
      },
    },
  },
});

/**
 * Tema oscuro de la cabecera (UX-06): fondo oscuro con texto claro. Sus botones,
 * textos secundarios y el menú de móvil (que se abre fuera de la cabecera pero
 * hereda este tema) toman los colores de aquí, sin estilos sueltos por componente.
 */
export const headerTheme = createTheme({
  spacing: SPACING,
  motion: { reducedMotion: "system" },
  transitions: TRANSITIONS,
  shape: { borderRadius: 0 },
  typography: TYPOGRAPHY,
  components: {
    ...sharedComponents(PALETTE.antiFlash),
  },
  palette: {
    mode: "dark",
    primary: { main: PALETTE.antiFlash },
    // El acento, como en el tema claro: «Crear cuenta» de la cabecera pública (UX-15).
    secondary: { main: ACCENT, dark: ACCENT_SCALE[800], light: ACCENT_SCALE[300], contrastText: "#FFFFFF" },
    text: { primary: PALETTE.antiFlash, secondary: PALETTE.loblolly },
    background: { default: PALETTE.richBlack, paper: "#0E2523" },
  },
});

declare module "@mui/material/Typography" {
  interface TypographyPropsVariantOverrides {
    display: true;
    stat: true;
    figure: true;
    quote: true;
    bubble: true;
    compact: true;
  }
}

declare module "@mui/material/Button" {
  interface ButtonPropsVariantOverrides {
    onImage: true;
  }
}

declare module "@mui/material/SvgIcon" {
  interface SvgIconPropsSizeOverrides {
    xlarge: true;
    xxlarge: true;
  }
}
