import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import { Trans, useTranslation } from "react-i18next";
import { CURRENT_POLICY_VERSION } from "@modules/consent/domain/CurrentPolicy";
import { Breadcrumbs } from "@shared/ui/components/Breadcrumbs";
import { LAYOUT } from "@shared/ui/layout";
import { CONTACT_EMAIL } from "@shared/ui/seo";
import { PageMeta } from "@shared/ui/components/PageMeta";
import { PrivacyAtAGlance } from "@shared/ui/components/PrivacyAtAGlance";

/**
 * RGPD (RNF-05): página pública, enlazada desde el modal de consentimiento
 * (RF-04/RF-07) — antes de esto, se pedía consentimiento sin nada que leer.
 * Contenido de borrador razonable para un TFM, no redactado por asesoría
 * legal — dejarlo así de explícito si algún día se usa fuera de ese
 * contexto. La versión mostrada coincide con `VERSION_POLITICA_ACTUAL`, la
 * misma que valida el backend (api/grant-consent.ts, api/activate-category.ts).
 */
export function PrivacyPolicyPage() {
  const { t } = useTranslation();

  return (
    <>
      <PageMeta title={t("breadcrumbs.politicaPrivacidad")} description={t("seo.privacidad")} path="/politica-privacidad" />
      <Breadcrumbs items={[{ label: t("breadcrumbs.inicio"), path: "/" }, { label: t("breadcrumbs.politicaPrivacidad") }]} align="start" />
      {/* Como las demás páginas: el contenedor de la página, y el texto a su ancho de lectura, a la izquierda. */}
      <Box sx={{ maxWidth: LAYOUT.page, mx: "auto", mt: 2, px: 2, pb: 6, "& > *": { maxWidth: LAYOUT.prose } }}>
        <Typography variant="h1" gutterBottom>
          {t("politicaPrivacidad.titulo")}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {t("politicaPrivacidad.version", { version: CURRENT_POLICY_VERSION })}
        </Typography>
        {/* Lo esencial primero, para quien no lee la política entera. */}
        <PrivacyAtAGlance />

        <Typography variant="h3" component="h2" gutterBottom sx={{ mt: 3 }}>
          {t("politicaPrivacidad.queDatosTitulo")}
        </Typography>
        <Typography variant="body1" sx={{ mb: 1 }}>
          {t("politicaPrivacidad.queDatosTexto")}
        </Typography>
        <Box component="ul" sx={{ mt: 0, mb: 2, pl: 3, display: "flex", flexDirection: "column", gap: 1 }}>
          {(t("politicaPrivacidad.queDatosLista", { returnObjects: true }) as string[]).map((item) => (
            <Typography component="li" variant="body1" key={item}>
              {item}
            </Typography>
          ))}
        </Box>
        <Typography variant="body1" sx={{ mb: 2 }}>
          {t("politicaPrivacidad.queDatosCierre")}
        </Typography>

        <Typography variant="h3" component="h2" gutterBottom sx={{ mt: 3 }}>
          {t("politicaPrivacidad.datosSensiblesTitulo")}
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          {t("politicaPrivacidad.datosSensiblesTexto")}
        </Typography>

        <Typography variant="h3" component="h2" gutterBottom sx={{ mt: 3 }}>
          {t("politicaPrivacidad.paraQueTitulo")}
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          {t("politicaPrivacidad.paraQueTexto")}
        </Typography>

        <Typography variant="h3" component="h2" gutterBottom sx={{ mt: 3 }}>
          {t("politicaPrivacidad.dondeTitulo")}
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          {t("politicaPrivacidad.dondeTexto")}
        </Typography>

        <Typography variant="h3" component="h2" gutterBottom sx={{ mt: 3 }}>
          {t("politicaPrivacidad.cuantoTiempoTitulo")}
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          {t("politicaPrivacidad.cuantoTiempoTexto")}
        </Typography>

        <Typography variant="h3" component="h2" gutterBottom sx={{ mt: 3 }}>
          {t("politicaPrivacidad.iaTitulo")}
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          {t("politicaPrivacidad.iaTexto")}
        </Typography>
        <Typography variant="h3" component="h2" gutterBottom sx={{ mt: 3 }}>
          {t("politicaPrivacidad.iaSugerenciasTitulo")}
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          {t("politicaPrivacidad.iaSugerenciasTexto")}
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          {t("politicaPrivacidad.iaLimiteTexto")}
        </Typography>
        <Typography variant="h3" component="h2" gutterBottom sx={{ mt: 3 }}>
          {t("politicaPrivacidad.compartidasTitulo")}
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          {t("politicaPrivacidad.compartidasTexto")}
        </Typography>
        <Typography variant="h3" component="h2" gutterBottom sx={{ mt: 3 }}>
          {t("politicaPrivacidad.videosTitulo")}
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          {t("politicaPrivacidad.videosTexto")}
        </Typography>
        <Typography variant="h3" component="h2" gutterBottom sx={{ mt: 3 }}>
          {t("politicaPrivacidad.tusDerechosTitulo")}
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          {t("politicaPrivacidad.tusDerechosTexto")}
        </Typography>

        <Typography variant="h3" component="h2" gutterBottom sx={{ mt: 3 }}>
          {t("politicaPrivacidad.contactoTitulo")}
        </Typography>
        <Typography variant="body1">
          <Trans i18nKey="politicaPrivacidad.contactoTexto" values={{ email: CONTACT_EMAIL }} components={{ email: <Link href={`mailto:${CONTACT_EMAIL}`} /> }} />
        </Typography>
      </Box>
    </>
  );
}
