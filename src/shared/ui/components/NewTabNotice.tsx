import Box from "@mui/material/Box";
import { useTranslation } from "react-i18next";

/** Oculto a la vista, no al lector de pantalla (el patrón «sr-only»). */
const SCREEN_READER_ONLY = { position: "absolute", width: 1, height: 1, p: 0, m: -1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", border: 0 } as const;

/**
 * « (se abre en una pestaña nueva)» al final del nombre de un enlace con `target="_blank"`, solo
 * para el lector de pantalla: quien ve la página tiene el icono. Va dentro del enlace, el último.
 */
export function NewTabNotice() {
  const { t } = useTranslation();
  return (
    <Box component="span" sx={SCREEN_READER_ONLY}>
      {` (${t("comun.nuevaPestana")})`}
    </Box>
  );
}
