import { lazy, Suspense, useCallback, useState, type MouseEvent } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { Trans, useTranslation } from "react-i18next";
import { FIRST_INTERVIEW_SECTIONS, scrollToSection } from "@modules/assessments/ui/interview/firstInterviewSections";
import { CHAPTERS, DISABLED_ON_IMAGE_SX } from "@shared/ui/chapters";
import { ChapterSection } from "@shared/ui/components/ChapterSection";
import { LAYOUT } from "@shared/ui/layout";
import { HowItWorksDialog } from "./HowItWorksDialog";

// La entrevista, en su propio archivo: el panel de siempre no la necesita.
const InterviewPage = lazy(() => import("@modules/assessments/ui/InterviewPage").then((module) => ({ default: module.InterviewPage })));

/**
 * Primera vez (todavía sin ninguna puntuación): una página seguida, como la portada. Arriba, la bienvenida (el
 * capítulo 1: su foto a toda la pantalla y el texto a la izquierda, con la cabecera transparente encima,
 * `HomeFrame`); debajo, los tres pasos de la primera entrevista, a los que baja el botón. «Cómo funciona» (UX-01)
 * se abre en una ventana.
 */
export function FirstTimeWelcome() {
  const { t } = useTranslation();
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState(false);
  // Aparte de `open`: al cerrarse, la ventana vuelve al mismo botón del que salió.
  const [howItWorksOrigin, setHowItWorksOrigin] = useState<string | undefined>(undefined);
  // «Empezar mi entrevista» baja a ella: hasta que se ha pintado (su código y sus datos), no tendría adónde.
  const [isInterviewReady, setIsInterviewReady] = useState(false);
  const markInterviewReady = useCallback(() => setIsInterviewReady(true), []);

  function openHowItWorks(event: MouseEvent<HTMLElement>) {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    setHowItWorksOrigin(`${left + width / 2}px ${top + height / 2}px`);
    setIsHowItWorksOpen(true);
  }

  return (
    <>
      <ChapterSection chapter={CHAPTERS.welcome} labelledBy="bienvenida-titulo" eyebrow={t("panel.bienvenidaEtiqueta")}>
        <Typography id="bienvenida-titulo" variant="display" component="h1" className="mlm-still" sx={{ mb: 2 }}>
          <Trans i18nKey="panel.bienvenidaTitulo" components={{ em: <span className="mlm-serif-em" />, br: <br /> }} />
        </Typography>
        <Typography variant="body1" className="mlm-pretty" sx={{ maxWidth: LAYOUT.narrow }}>
          {t("panel.bienvenidaTexto")}
        </Typography>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ alignItems: { xs: "stretch", sm: "center" }, mt: { xs: 3, sm: 4 } }}>
          <Button variant="onImage" color="secondary" size="large" endIcon={<ArrowDownwardIcon />} disabled={!isInterviewReady} onClick={() => scrollToSection(FIRST_INTERVIEW_SECTIONS.intro)} sx={DISABLED_ON_IMAGE_SX}>
            {t("panel.empezar")}
          </Button>
          <Button variant="onImage" size="large" startIcon={<InfoOutlinedIcon />} aria-haspopup="dialog" onClick={openHowItWorks}>
            {t("guia.comoFunciona")}
          </Button>
        </Stack>
      </ChapterSection>
      {/* Mientras llega, el sitio de su primera sección: así no salta nada al aparecer. */}
      <Suspense fallback={<Box sx={{ minHeight: "100svh" }} />}>
        <InterviewPage embedded onReady={markInterviewReady} />
      </Suspense>
      <HowItWorksDialog open={isHowItWorksOpen} origin={howItWorksOrigin} onClose={() => setIsHowItWorksOpen(false)} />
    </>
  );
}
