import { Link as RouterLink } from "react-router";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import { useTranslation } from "react-i18next";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { AI_GUIDE_CONTENT } from "@modules/technology/domain/aiGuide";

const ITEMS_OF_THIS_APP = ["ideas", "sugerencias", "nunca", "apagado"] as const;

/** RF-49 (Tecnología): "Lo que nunca le das a una IA". Vale para cualquier asistente, no solo el de la app. */
export function NeverShareSection() {
  const { t } = useTranslation();
  return (
    <LandingSection icon={BlockOutlinedIcon} title={t("tecnologia.nuncaCompartas.titulo")} intro={t("tecnologia.nuncaCompartas.intro")}>
      {/* Cada cosa, en su tarjeta, con el mismo icono de "no". */}
      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3, 1fr)" }, gap: 1.5 }}>
        {AI_GUIDE_CONTENT.neverShare.map((item) => (
          <Typography key={item} component="li" variant="body2" sx={{ p: 2, display: "flex", gap: 1.5, alignItems: "flex-start", bgcolor: "background.paper", border: 1, borderColor: "divider", borderTop: 3, borderTopColor: "secondary.main" }}>
            <BlockOutlinedIcon fontSize="small" color="secondary" sx={{ mt: 0.125 }} aria-hidden />
            {t(`tecnologia.nuncaCompartas.items.${item}`)}
          </Typography>
        ))}
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        {t("tecnologia.nuncaCompartas.ajustes")}
      </Typography>
    </LandingSection>
  );
}

/**
 * RF-49 (Tecnología): "Cómo usa la IA MyLifeMirror". Lo mismo que dice la
 * política de privacidad, en corto, con el enlace para activarla o apagarla.
 */
export function ThisAppAiSection() {
  const { t } = useTranslation();
  return (
    <LandingSection icon={ShieldOutlinedIcon} title={t("tecnologia.estaApp.titulo")} intro={t("tecnologia.estaApp.intro")}>
      <Box component="ul" sx={{ listStyle: "none", m: 0, p: { xs: 2, md: 3 }, display: "grid", gap: 1.5, bgcolor: "background.paper", border: 1, borderColor: "divider", borderLeft: 4, borderLeftColor: "secondary.main" }}>
        {ITEMS_OF_THIS_APP.map((item) => (
          <Typography key={item} component="li" variant="body2" sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
            <CheckCircleOutlineIcon fontSize="small" color="secondary" sx={{ mt: 0.125 }} aria-hidden />
            {t(`tecnologia.estaApp.items.${item}`)}
          </Typography>
        ))}
      </Box>
      <Box sx={{ mt: 2, display: "flex", gap: 3, flexWrap: "wrap" }}>
        <Link component={RouterLink} to="/perfil/datos" variant="body2">
          {t("tecnologia.estaApp.ajustes")}
        </Link>
        <Link component={RouterLink} to="/politica-privacidad" variant="body2">
          {t("tecnologia.estaApp.politica")}
        </Link>
      </Box>
    </LandingSection>
  );
}
