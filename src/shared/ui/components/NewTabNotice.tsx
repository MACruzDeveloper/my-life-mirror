import Box from "@mui/material/Box";
import { useTranslation } from "react-i18next";
import { VISUALLY_HIDDEN } from "@shared/ui/visuallyHidden";

/**
 * « (se abre en una pestaña nueva)» al final del nombre de un enlace con `target="_blank"`, solo
 * para el lector de pantalla: quien ve la página tiene el icono. Va dentro del enlace, el último.
 */
export function NewTabNotice() {
  const { t } = useTranslation();
  return (
    <Box component="span" sx={VISUALLY_HIDDEN}>
      {` (${t("comun.nuevaPestana")})`}
    </Box>
  );
}
