import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router";
import { PageMeta } from "@shared/ui/components/PageMeta";
import { ProtectedLayout } from "@shared/ui/components/ProtectedLayout";
import { useOptionalSession } from "@shared/ui/context/SessionContext";
import { LAYOUT } from "@shared/ui/layout";
import { AUTHOR, CONTENT_REVIEWED } from "@shared/ui/seo";
import { NewTabNotice } from "@shared/ui/components/NewTabNotice";

/** La ruta `/sobre-el-proyecto`, con o sin sesión; sin ella, las migas vuelven a la portada. */
export function AboutRoute() {
  const { t } = useTranslation();
  const signedIn = useOptionalSession()?.authenticated === true;
  return (
    <ProtectedLayout breadcrumbs={[{ label: t("breadcrumbs.inicio"), path: signedIn ? "/inicio" : "/" }, { label: t("sobreProyecto.titulo") }]}>
      <AboutPage />
    </ProtectedLayout>
  );
}

const SECTIONS = ["queEs", "quien", "contenido", "ia", "limites"] as const;

/**
 * GEO: quién hace la app, cómo se escribe y revisa su contenido, qué hace la IA y lo que la app
 * no es, con la fecha de la última revisión. Es lo que buscadores y asistentes de IA miran para
 * fiarse de una página de bienestar. Pública, en el pie de todas las páginas.
 */
export function AboutPage() {
  const { t, i18n } = useTranslation();
  const reviewedOn = new Intl.DateTimeFormat(i18n.language, { dateStyle: "long", timeZone: "UTC" }).format(new Date(CONTENT_REVIEWED));

  return (
    <Box sx={{ maxWidth: LAYOUT.page, mx: "auto", px: 2, "& > *": { maxWidth: LAYOUT.prose }, py: { xs: 3, md: 5 } }}>
      <PageMeta title={t("sobreProyecto.titulo")} description={t("seo.sobreProyecto")} path="/sobre-el-proyecto" />
      <Typography variant="h1" gutterBottom>
        {t("sobreProyecto.titulo")}
      </Typography>
      {SECTIONS.map((section) => (
        <Fragment key={section}>
          <Typography variant="h2" sx={{ mt: 4, mb: 1 }}>
            {t(`sobreProyecto.${section}Titulo`)}
          </Typography>
          <Typography variant="body1" className="mlm-pretty">
            {t(`sobreProyecto.${section}`, { autor: AUTHOR.name })}
          </Typography>
          {section === "quien" && (
            <Typography variant="body1" sx={{ mt: 1 }}>
              <Link href={AUTHOR.url} target="_blank" rel="me noopener noreferrer" color="secondary" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
                {t("sobreProyecto.perfil", { autor: AUTHOR.name })}
                <OpenInNewIcon fontSize="inherit" aria-hidden />
                <NewTabNotice />
              </Link>
            </Typography>
          )}
          {section === "limites" && (
            <Typography variant="body1" className="mlm-pretty" sx={{ mt: 1 }}>
              {t("sobreProyecto.ayuda")}{" "}
              <Link component={RouterLink} to="/ayuda" color="secondary">
                {t("breadcrumbs.ayuda")}
              </Link>
            </Typography>
          )}
        </Fragment>
      ))}
      <Typography variant="body2" color="text.secondary" sx={{ mt: 4 }}>
        {t("sobreProyecto.revisado", { fecha: reviewedOn })}
      </Typography>
    </Box>
  );
}
