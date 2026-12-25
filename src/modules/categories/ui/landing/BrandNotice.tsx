import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { LAYOUT } from "@shared/ui/layout";

/** Al pie de una página de categoría: la imagen (generada con IA) tiene elementos que recuerdan a marcas reales, sin relación con la app. */
export function BrandNotice() {
  const { t } = useTranslation();
  return (
    <Box component="aside" aria-labelledby="aviso-marcas" sx={{ maxWidth: LAYOUT.page, mx: "auto", px: 2, pb: 2 }}>
      <Typography id="aviso-marcas" variant="caption" component="h2" sx={{ fontWeight: 700, display: "block" }}>
        * {t("paginasCategoria.avisoMarcasTitulo")}
      </Typography>
      <Typography variant="caption" color="text.secondary" component="p">
        {t("paginasCategoria.avisoMarcas")}
      </Typography>
    </Box>
  );
}
