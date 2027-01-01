import Box from "@mui/material/Box";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { Link as RouterLink, useLocation } from "react-router";
import { ProtectedLayout } from "@shared/ui/components/ProtectedLayout";
import { useOptionalSession } from "@shared/ui/context/SessionContext";
import { LAYOUT } from "@shared/ui/layout";
import { HowItWorksTab } from "./about/HowItWorksTab";
import { ProjectTab } from "./about/ProjectTab";

/**
 * Las pestañas de «Acerca de», cada una con su dirección: se pueden enlazar, y cada una conserva su
 * HTML prerenderizado, su canónica y su sitio en el mapa del sitio (shared/ui/prerender.ts).
 */
const ABOUT_TABS = [
  { path: "/como-funciona", labelKey: "guia.comoFunciona", Content: HowItWorksTab },
  { path: "/sobre-el-proyecto", labelKey: "sobreProyecto.titulo", Content: ProjectTab },
] as const;

/** Las rutas `/como-funciona` y `/sobre-el-proyecto`, con o sin sesión; sin ella, las migas vuelven a la portada. */
export function AboutRoute() {
  const { t } = useTranslation();
  const signedIn = useOptionalSession()?.authenticated === true;
  return (
    <ProtectedLayout breadcrumbs={[{ label: t("breadcrumbs.inicio"), path: signedIn ? "/inicio" : "/" }, { label: t("guia.acercaDe") }]}>
      <AboutPage />
    </ProtectedLayout>
  );
}

/**
 * «Acerca de»: cómo funciona la app (UX-15) y quién la hace (GEO), en una sola página con dos
 * pestañas. Antes eran dos páginas; el contenido de cada una no cambia.
 */
export function AboutPage() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const current = Math.max(
    0,
    ABOUT_TABS.findIndex((tab) => tab.path === pathname),
  );
  const { Content } = ABOUT_TABS[current];

  return (
    <Box sx={{ maxWidth: LAYOUT.page, mx: "auto", px: 2, py: { xs: 3, md: 5 } }}>
      <Typography variant="h1" gutterBottom>
        {t("acercaDe.titulo")}
      </Typography>
      <Tabs value={current} aria-label={t("acercaDe.pestanas")} variant="scrollable" allowScrollButtonsMobile sx={{ borderBottom: 1, borderColor: "divider", maxWidth: LAYOUT.prose }}>
        {ABOUT_TABS.map((tab, index) => (
          <Tab key={tab.path} id={`acerca-de-${index}`} aria-controls="acerca-de-panel" label={t(tab.labelKey)} component={RouterLink} to={tab.path} />
        ))}
      </Tabs>
      <Box role="tabpanel" id="acerca-de-panel" aria-labelledby={`acerca-de-${current}`} sx={{ "& > *": { maxWidth: LAYOUT.prose }, pt: 1 }}>
        <Content />
      </Box>
    </Box>
  );
}
