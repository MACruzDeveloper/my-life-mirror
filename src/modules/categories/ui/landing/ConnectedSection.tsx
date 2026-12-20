import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import HubOutlinedIcon from "@mui/icons-material/HubOutlined";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router";
import { connectionsOf } from "@modules/categories/domain/categoryConnections";
import { categoryIcon } from "@modules/categories/ui/categoryIcons";
import { useCategoryLabel } from "@modules/categories/ui/categoryLabels";
import { useCategoryLabelsQuery } from "@modules/categories/ui/queries";
import { ACCENT } from "@shared/ui/theme";
import { LandingSection } from "./LandingSection";

/**
 * RF-49: «Conectado con». Las páginas relacionadas con esta, cada una con su
 * motivo: la vida no va por categorías separadas. Igual para todo el mundo.
 */
export function ConnectedSection({ categoryKey }: { categoryKey: string }) {
  const { t } = useTranslation();
  const labels = useCategoryLabelsQuery().data;
  const { categoryLabel } = useCategoryLabel();
  const targets = connectionsOf(categoryKey)
    .map((key) => ({ key, name: categoryLabel((Array.isArray(labels) ? labels : []).find((label) => label.key === key && !label.retired)?.catalogId).name }))
    .filter(({ name }) => name !== "");
  if (targets.length === 0) return null;

  return (
    <LandingSection icon={HubOutlinedIcon} title={t("conectado.titulo")} intro={t("conectado.intro")}>
      <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 2 }}>
        {targets.map(({ key, name }) => {
          const Icon = categoryIcon(key);
          return (
            <li key={key}>
              <Box
                component={RouterLink}
                to={`/categorias/${key}`}
                sx={{
                  height: "100%",
                  boxSizing: "border-box",
                  display: "flex",
                  gap: 1.5,
                  alignItems: "flex-start",
                  p: 2,
                  border: 1,
                  borderColor: "divider",
                  borderLeft: 4,
                  borderLeftColor: "secondary.main",
                  borderRadius: 2,
                  bgcolor: "background.paper",
                  color: "text.primary",
                  textDecoration: "none",
                  "&:hover, &:focus-visible": { bgcolor: alpha(ACCENT, 0.07) },
                }}
              >
                <Icon sx={{ color: "secondary.main", mt: 0.25 }} aria-hidden />
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="subtitle2" component="span" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    {name}
                    <ArrowForwardIcon sx={{ fontSize: 16 }} aria-hidden />
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t(`conectado.motivos.${categoryKey}.${key}`)}
                  </Typography>
                </Box>
              </Box>
            </li>
          );
        })}
      </Box>
    </LandingSection>
  );
}
