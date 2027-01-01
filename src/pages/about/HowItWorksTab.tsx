import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router";
import { HowItWorks } from "@shared/ui/components/HowItWorks";
import { useOptionalSession } from "@shared/ui/context/SessionContext";
import { PageMeta } from "@shared/ui/components/PageMeta";
import { PrivacyAtAGlance } from "@shared/ui/components/PrivacyAtAGlance";

/**
 * UX-15: «Cómo funciona», la primera pestaña de «Acerca de» (antes, la segunda parte de la portada):
 * qué es la app, sus pasos y que los datos son de cada cual. Pública; con sesión,
 * el botón lleva a Inicio en vez de a crear la cuenta.
 */
export function HowItWorksTab() {
  const { t } = useTranslation();
  const signedIn = useOptionalSession()?.authenticated === true;
  const faq = t("comoFunciona.preguntas", { returnObjects: true }) as { pregunta: string; respuesta: string }[];

  return (
    <>
      <PageMeta title={t("guia.comoFunciona")} description={t("seo.comoFunciona")} path="/como-funciona" />
      <Typography variant="body1" className="mlm-pretty" sx={{ mb: 3 }}>
        {t("landing.descripcion")}
      </Typography>
      <HowItWorks titled={false} />
      <Typography variant="h2" sx={{ mt: 4, mb: 1 }}>
        {t("comoFunciona.privacidadTitulo")}
      </Typography>
      <Typography variant="body1" className="mlm-pretty" sx={{ mb: 2 }}>
        {t("comoFunciona.privacidad")}
      </Typography>
      <PrivacyAtAGlance />
      {/* GEO: las mismas preguntas van como FAQPage en el HTML prerenderizado (shared/ui/prerender.ts). */}
      <Typography variant="h2" sx={{ mt: 4, mb: 1 }}>
        {t("comoFunciona.preguntasTitulo")}
      </Typography>
      {faq.map(({ pregunta, respuesta }) => (
        <Fragment key={pregunta}>
          <Typography variant="h3" sx={{ mt: 2, mb: 0.5 }}>
            {pregunta}
          </Typography>
          <Typography variant="body1" className="mlm-pretty">
            {respuesta}
          </Typography>
        </Fragment>
      ))}
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mt: 4 }}>
        {signedIn ? (
          <Button component={RouterLink} to="/inicio" variant="contained" color="secondary">
            {t("landing.irAInicio")}
          </Button>
        ) : (
          <Button component={RouterLink} to="/registro" variant="contained" color="secondary">
            {t("landing.crearCuenta")}
          </Button>
        )}
        <Button component={RouterLink} to="/categorias" variant="outlined" color="secondary">
          {t("landing.verCategorias")}
        </Button>
      </Stack>
    </>
  );
}
