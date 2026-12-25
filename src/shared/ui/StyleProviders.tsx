import { FONT_QUOTE } from "./fonts";
import type { ReactNode } from "react";
import CssBaseline from "@mui/material/CssBaseline";
import GlobalStyles from "@mui/material/GlobalStyles";
import { StyledEngineProvider, ThemeProvider, alpha } from "@mui/material/styles";
import { ACCENT, ACCENT_TEXT, theme } from "./theme";

/** Orden de las capas: lo que va después gana. El CSS sin capa (`index.css`, `css/skin.css`) gana a todas. */
const LAYER_ORDER = "@layer theme, base, mui, components, utilities;";

/** Los tokens que usa el CSS propio (`css/skin.css`), publicados una vez desde el tema: así el CSS no copia colores. */
const CSS_TOKENS = { ":root": { "--mlm-accent-text": ACCENT_TEXT, "--mlm-accent-soft": alpha(ACCENT, 0.08), "--mlm-font-quote": FONT_QUOTE } };

/**
 * Tema de MUI y capas CSS: con `enableCssLayer`, todos los estilos de MUI (también
 * los `sx`) van en la capa `mui`, y cualquier CSS propio sin capa les gana sin
 * `!important` ni pelear con la especificidad (`.mi-clase`, `.MuiButton-root`).
 * Lo global (colores, tipografía, bordes) sigue en el tema; lo visual concreto,
 * en clases propias.
 */
export function StyleProviders({ children }: { children: ReactNode }) {
  return (
    <StyledEngineProvider enableCssLayer>
      <GlobalStyles styles={LAYER_ORDER} />
      <GlobalStyles styles={CSS_TOKENS} />
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </StyledEngineProvider>
  );
}
