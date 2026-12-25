import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router";
import { PageMeta } from "@shared/ui/components/PageMeta";
import { LAYOUT } from "@shared/ui/layout";

/**
 * Una dirección que no existe: el aviso y el camino a la portada, en lugar de una pantalla en
 * blanco, y `noindex` para que los buscadores no la tomen por una página («soft 404»: el
 * servidor responde 200 a todo, porque la app es una sola página).
 */
export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <Box sx={{ maxWidth: LAYOUT.prose, mx: "auto", px: 2, py: { xs: 4, md: 6 } }}>
      <PageMeta title={t("noEncontrada.titulo")} noindex />
      <Typography variant="h1" gutterBottom>
        {t("noEncontrada.titulo")}
      </Typography>
      <Typography variant="body1" sx={{ mb: 3 }}>
        {t("noEncontrada.texto")}
      </Typography>
      <Button component={RouterLink} to="/" variant="contained" color="secondary">
        {t("noEncontrada.irPortada")}
      </Button>
    </Box>
  );
}
