import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExploreOutlinedIcon from "@mui/icons-material/ExploreOutlined";
import { useTranslation } from "react-i18next";
import { exploreTopicsFor } from "@modules/categories/domain/exploreTopics";
import { LandingSection } from "./LandingSection";

/**
 * RF-49: qué es cada cosa y cómo suele ser, para quien tenga curiosidad. Informa: no recomienda ni promete nada. Sin temas, no ocupa sitio.
 * Cada página, con su introducción; el título, el común salvo que la página tenga el suyo (Finanzas: las inversiones).
 */
export function ExploreSection({ categoryKey }: { categoryKey: string }) {
  const { t } = useTranslation();
  const topics = exploreTopicsFor(categoryKey);
  if (topics.length === 0) return null;

  return (
    <LandingSection icon={ExploreOutlinedIcon} title={t(`explorar.titulos.${categoryKey}`, { defaultValue: t("explorar.titulo") })} intro={t(`explorar.intros.${categoryKey}`)}>
      <Box sx={{ border: 1, borderColor: "divider" }}>
        {topics.map(({ key, notice }) => (
          <Accordion key={key} disableGutters elevation={0} square>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box>
                <Typography variant="subtitle2" component="span" sx={{ display: "block" }}>
                  {t(`explorar.temas.${key}.titulo`)}
                </Typography>
                <Typography variant="body2" component="span" color="text.secondary">
                  {t(`explorar.temas.${key}.que`)}
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails sx={{ maxWidth: 760 }}>
              <Typography variant="body2">{t(`explorar.temas.${key}.como`)}</Typography>
              {notice && (
                <Typography variant="body2" sx={{ mt: 1.5, pl: 1.5, borderLeft: 3, borderColor: "secondary.main" }}>
                  {t(`explorar.avisos.${notice}`)}
                </Typography>
              )}
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>
    </LandingSection>
  );
}
