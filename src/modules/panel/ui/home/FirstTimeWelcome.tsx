import Box from "@mui/material/Box";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router";
import { HowItWorks } from "@shared/ui/components/HowItWorks";
import { LAYOUT } from "@shared/ui/layout";

/**
 * Primera vez (todavía sin ninguna puntuación): en vez de un panel vacío, una invitación grande a la entrevista,
 * con los mismos pasos que la portada (UX-01: justo después de registrarse es donde más hacía falta).
 */
export function FirstTimeWelcome() {
  const { t } = useTranslation();

  return (
    <Box sx={{ maxWidth: LAYOUT.narrow, mx: "auto", mt: { xs: 4, sm: 8 }, textAlign: "center", px: 2 }}>
      <Typography variant="h1" gutterBottom>
        {t("panel.bienvenidaTitulo")}
      </Typography>
      <Typography variant="body1" sx={{ mb: 4 }}>
        {t("panel.bienvenidaTexto")}
      </Typography>
      <Button component={RouterLink} to="/perfil/entrevista" variant="contained" color="secondary" size="large" endIcon={<ArrowForwardIcon />} sx={{ px: 5, py: 1.5 }}>
        {t("panel.empezar")}
      </Button>
      <Box sx={{ mt: { xs: 5, sm: 6 }, mb: 4 }}>
        <HowItWorks />
      </Box>
    </Box>
  );
}
