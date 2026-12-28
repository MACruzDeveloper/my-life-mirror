import Box from "@mui/material/Box";
import { useTranslation } from "react-i18next";

/** El destino de `SkipLink`: el `main` de cada pantalla. */
export const MAIN_CONTENT_ID = "contenido";

/**
 * «Saltar al contenido» (WCAG 2.4.1): el primer elemento al que llega el tabulador. Oculto
 * hasta que tiene el foco; lleva al `main` sin pasar por toda la cabecera.
 */
export function SkipLink() {
  const { t } = useTranslation();
  return (
    <Box
      component="a"
      href={`#${MAIN_CONTENT_ID}`}
      sx={{
        position: "absolute",
        left: 8,
        top: -64,
        zIndex: "tooltip",
        px: 2,
        py: 1,
        bgcolor: "primary.main",
        color: "primary.contrastText",
        typography: "body2",
        fontWeight: 700,
        "&:focus": { top: 8 },
      }}
    >
      {t("comun.saltarAlContenido")}
    </Box>
  );
}
