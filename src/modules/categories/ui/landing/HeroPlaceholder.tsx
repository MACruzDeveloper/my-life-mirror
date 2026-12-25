import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import { useTranslation } from "react-i18next";
import { HERO_HEIGHT } from "./landingLayout";

/**
 * Mientras llega una página de categoría (su código la primera vez, o los textos del
 * catálogo): el hueco de la imagen de cabecera, del mismo color que se ve antes de que
 * cargue, con el indicador encima. La cabecera de la app, transparente, se lee sobre él y
 * la página no salta al llegar.
 */
export function HeroPlaceholder() {
  const { t } = useTranslation();
  return (
    <Box sx={{ height: HERO_HEIGHT, bgcolor: "primary.main", color: "common.white", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <CircularProgress color="inherit" aria-label={t("comun.cargando")} />
    </Box>
  );
}
