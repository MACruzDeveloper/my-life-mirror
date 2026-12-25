import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTranslation } from "react-i18next";

const INTERVIEW_STEPS = ["intro", "categories", "questions"] as const;
export type InterviewStep = (typeof INTERVIEW_STEPS)[number];

const STEP_LABEL_KEYS: Record<InterviewStep, string> = {
  intro: "entrevista.pasoIntro",
  categories: "entrevista.pasoCategorias",
  questions: "entrevista.pasoPreguntas",
};

/** UX-07: dónde está el usuario en su primera entrevista (introducción → categorías → preguntas). */
export function InterviewSteps({ active }: { active: InterviewStep }) {
  const { t } = useTranslation();
  const activeIndex = INTERVIEW_STEPS.indexOf(active);
  // En móvil, la etiqueta debajo del número: en una fila no cabían los tres pasos (desbordaba 13 px en 375).
  const isMobile = useMediaQuery(useTheme().breakpoints.down("sm"), { noSsr: true });

  return (
    <Stepper activeStep={activeIndex} alternativeLabel={isMobile} aria-label={t("entrevista.pasosAria")}>
      {INTERVIEW_STEPS.map((step, index) => (
        <Step key={step} completed={index < activeIndex} aria-current={index === activeIndex ? "step" : undefined}>
          <StepLabel>{t(STEP_LABEL_KEYS[step])}</StepLabel>
        </Step>
      ))}
    </Stepper>
  );
}
