import { useEffect, useState } from "react";
import { Link as RouterLink, useLocation } from "react-router";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";
import { alpha, useTheme } from "@mui/material/styles";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import LightbulbOutlinedIcon from "@mui/icons-material/LightbulbOutlined";
import { useTranslation } from "react-i18next";
import { useProfile } from "@modules/accounts/ui/queries";
import { useCategoryLabel } from "@modules/categories/ui/categoryLabels";
import { useCategoryLabelsQuery } from "@modules/categories/ui/queries";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { ForYouTag } from "@modules/categories/ui/landing/ChoiceFeedback";
import { revealSection } from "@modules/categories/ui/landing/revealSection";
import { AI_AREAS, type AiArea, aiWorkGroupFor } from "@modules/technology/domain/aiGuide";
import { PromptBox } from "./PromptBox";
import { AI_ANCHOR, AI_AREAS_ANCHOR, aiTabFromHash } from "./technologyAnchors";

/**
 * RF-49 (Tecnología): "La IA, para ti", el bloque principal de la página
 * (decisión del autor, 20 dic.). Primero, la IA en el trabajo de cada cual,
 * según la profesión del perfil (RF-46); después, una pestaña por área de la
 * vida, con usos, un prompt para copiar y su límite. Contenido curado: la app
 * no llama a ninguna IA aquí. Desde otras páginas se llega a su pestaña
 * (`#ia-<clave>`), que se abre y se resalta.
 */
export function AiForYouSection() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { hash } = useLocation();
  const labels = useCategoryLabelsQuery().data;
  const { categoryLabel } = useCategoryLabel();
  // Solo las áreas con página en el catálogo de la app (si administración retirara una, su pestaña no sale).
  const areas = AI_AREAS.map((area) => ({ area, name: categoryLabel((labels ?? []).find((label) => label.key === area.category && !label.retired)?.catalogId).name })).filter(({ name }) => name !== "");
  const requested = aiTabFromHash(hash);
  const [selected, setSelected] = useState(() => (requested && AI_AREAS.some((area) => area.category === requested) ? requested : AI_AREAS[0].category));
  const current = areas.find(({ area }) => area.category === selected) ?? areas[0];

  // Al llegar con un enlace a una pestaña, se baja hasta las pestañas y se resaltan (una vez).
  useEffect(() => {
    if (!requested) return;
    const frame = window.requestAnimationFrame(() => revealSection(AI_AREAS_ANCHOR, theme.palette.secondary.main));
    return () => window.cancelAnimationFrame(frame);
  }, [requested, theme.palette.secondary.main]);

  return (
    <LandingSection id={AI_ANCHOR} icon={AutoAwesomeOutlinedIcon} title={t("tecnologia.ia.titulo")} intro={t("tecnologia.ia.intro")}>
      <AiAtWork />
      {/* El consejo, como una nota al margen: fondo con un toque del acento. */}
      <Box sx={{ my: 3, p: 2, display: "flex", gap: 1.5, alignItems: "flex-start", bgcolor: alpha(theme.palette.secondary.main, 0.08) }}>
        <LightbulbOutlinedIcon color="secondary" aria-hidden />
        <Box>
          <Typography variant="subtitle2" component="h3">
            {t("tecnologia.ia.consejoTitulo")}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t("tecnologia.ia.consejo")}
          </Typography>
        </Box>
      </Box>
      {current && (
        <Box id={AI_AREAS_ANCHOR} sx={{ scrollMarginTop: 88 }}>
          <Tabs
            value={current.area.category}
            onChange={(_, value: string) => setSelected(value)}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            textColor="secondary"
            indicatorColor="secondary"
            aria-label={t("tecnologia.ia.pestanas")}
            // La activa, rellena del acento con el texto en blanco (ACCENT llega a 4,5:1 con blanco); la línea de abajo la une al panel.
            sx={{
              borderBottom: 2,
              borderColor: "secondary.main",
              "& .MuiTabs-indicator": { display: "none" },
              "& .MuiTab-root": { textTransform: "none", minHeight: 44, "&:hover": { bgcolor: alpha(theme.palette.secondary.main, 0.08) } },
              "& .MuiTab-root.Mui-selected": { bgcolor: "secondary.main", color: "secondary.contrastText", fontWeight: 600 },
            }}
          >
            {areas.map(({ area, name }) => (
              <Tab key={area.category} value={area.category} label={name} id={`ia-tab-${area.category}`} aria-controls={`ia-panel-${area.category}`} />
            ))}
          </Tabs>
          <AreaPanel area={current.area} />
        </Box>
      )}
    </LandingSection>
  );
}

/** Una pestaña: para qué te sirve, el prompt y lo que no le pides; en las delicadas, el aviso y las líneas de ayuda. */
function AreaPanel({ area }: { area: AiArea }) {
  const { t } = useTranslation();
  const base = `tecnologia.ia.areas.${area.category}`;
  return (
    <Box role="tabpanel" id={`ia-panel-${area.category}`} aria-labelledby={`ia-tab-${area.category}`} sx={{ p: { xs: 2, md: 3 }, bgcolor: "background.paper", border: 1, borderTop: 0, borderColor: "divider" }}>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3 }}>
        <UseList title={t("tecnologia.ia.paraQue")} items={area.uses.map((use) => t(`${base}.usos.${use}`))} />
        <PromptBox text={t(`${base}.prompt`)} />
      </Box>
      {/* El límite, en su caja: neutra (no es un error ni un aviso), con el borde de los separadores. */}
      <Box sx={{ mt: 3, p: 2, display: "flex", gap: 1.5, alignItems: "flex-start", bgcolor: "background.default", borderLeft: 4, borderColor: "divider" }}>
        <BlockOutlinedIcon fontSize="small" sx={{ color: "text.secondary", mt: 0.25 }} aria-hidden />
        <Box>
          <Typography variant="subtitle2" component="h4">
            {t("tecnologia.ia.limiteTitulo")}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t(`${base}.limite`)}
          </Typography>
        </Box>
      </Box>
      {area.careful && (
        <Alert severity="info" sx={{ mt: 2 }}>
          {t("tecnologia.ia.sensible")}{" "}
          <Link component={RouterLink} to="/ayuda">
            {t("tecnologia.ia.lineasAyuda")}
          </Link>
        </Alert>
      )}
    </Box>
  );
}

/** "La IA en tu trabajo", con la profesión del perfil; sin ella, cómo indicarla. */
function AiAtWork() {
  const { t } = useTranslation();
  const occupation = useProfile().data?.occupation;
  const group = aiWorkGroupFor(occupation);
  if (!group) {
    return (
      <Typography variant="body2" color="text.secondary">
        {occupation === "otra" ? t("tecnologia.ia.trabajo.otra") : t("tecnologia.ia.trabajo.sinProfesion")}{" "}
        <Link component={RouterLink} to="/perfil">
          {t("tecnologia.ia.trabajo.irAlPerfil")}
        </Link>
      </Typography>
    );
  }
  const base = `tecnologia.ia.trabajo.grupos.${group.group}`;
  return (
    <Box component="article" aria-labelledby="ia-trabajo-titulo" sx={{ p: { xs: 2, md: 3 }, border: 1, borderLeft: 4, borderColor: "secondary.main", bgcolor: "background.paper" }}>
      <ForYouTag />
      <Typography id="ia-trabajo-titulo" variant="subtitle1" component="h3" sx={{ fontWeight: 600, mb: 1.5 }}>
        {t("tecnologia.ia.trabajo.titulo", { profesion: t(`perfil.ocupaciones.${occupation}`) })}
      </Typography>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3 }}>
        <UseList title={t("tecnologia.ia.paraQue")} items={group.uses.map((use) => t(`${base}.usos.${use}`))} />
        <PromptBox text={t(`${base}.prompt`)} />
      </Box>
    </Box>
  );
}

function UseList({ title, items }: { title: string; items: string[] }) {
  return (
    <Box>
      <Typography variant="subtitle2" component="h4" sx={{ mb: 0.5 }}>
        {title}
      </Typography>
      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 1 }}>
        {items.map((item) => (
          <Typography key={item} component="li" variant="body2" sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
            <CheckCircleOutlineIcon fontSize="small" color="secondary" sx={{ mt: 0.125 }} aria-hidden />
            {item}
          </Typography>
        ))}
      </Box>
    </Box>
  );
}
