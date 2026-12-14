import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import VolunteerActivismOutlinedIcon from "@mui/icons-material/VolunteerActivismOutlined";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router";
import type { CategoryDto } from "../queries";
import { LandingSection } from "./LandingSection";

/** RF-49: lo que la persona marcó en la entrevista en "¿Qué te ayuda?" (RF-41) y "¿Qué te lo pone difícil?" (RF-42). Aquí se lee; se cambia allí. `children`: lo propio de la categoría (en Vida social, los sitios y planes). */
export function HelpSection({ category, children }: { category?: CategoryDto; children?: ReactNode }) {
  const { t } = useTranslation();
  const groups = [
    { title: t("queAyuda.ayuda"), labels: (category?.experienceTags ?? []).map((tag) => t(`experiencias.${tag}`)) },
    { title: t("queAyuda.dificil"), labels: (category?.difficultyTags ?? []).map((tag) => t(`situaciones.${tag}`)) },
  ];
  return (
    <LandingSection icon={VolunteerActivismOutlinedIcon} title={t("queAyuda.titulo")}>
      <Box sx={{ p: 2.5, border: 1, borderColor: "divider", bgcolor: "background.paper", display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2 }}>
        {groups.map(({ title, labels }) => (
          <Box key={title}>
            <Typography variant="subtitle2" component="h3" gutterBottom>
              {title}
            </Typography>
            {labels.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                {t("queAyuda.ninguna")}
              </Typography>
            ) : (
              <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexWrap: "wrap", gap: 1 }}>
                {labels.map((label) => (
                  <Chip key={label} component="li" label={label} variant="outlined" />
                ))}
              </Box>
            )}
          </Box>
        ))}
        <Link component={RouterLink} to="/perfil/entrevista" variant="body2" sx={{ justifySelf: "start" }}>
          {t("queAyuda.cambiar")}
        </Link>
        {children && <Box sx={{ gridColumn: "1 / -1", borderTop: 1, borderColor: "divider", pt: 2, minWidth: 0 }}>{children}</Box>}
      </Box>
    </LandingSection>
  );
}
