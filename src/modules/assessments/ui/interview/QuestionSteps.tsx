import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import { useTranslation } from "react-i18next";

export interface QuestionStep {
  id: string;
  name: string;
  /** La puntuación que se ve (guardada o cambiada), si la tiene. */
  score?: number;
}

/**
 * Las categorías elegidas de la primera entrevista, numeradas como los pasos de la introducción: dónde se está
 * (la actual, resaltada) y cuáles faltan. Cada fila lleva a su pregunta: así se vuelve a una que se saltó.
 * Sustituye, la primera vez, a la barra de accesos y a «Tu progreso».
 */
export function QuestionSteps({ steps, currentId, onSelect }: { steps: QuestionStep[]; currentId: string | null; onSelect: (id: string) => void }) {
  const { t } = useTranslation();
  return (
    <Box component="ol" aria-label={t("entrevista.elegirTitulo")} sx={{ listStyle: "none", m: 0, p: 0, borderBottom: 1, borderColor: (theme) => alpha(theme.palette.common.white, 0.3) }}>
      {steps.map((step, index) => {
        const current = step.id === currentId;
        return (
          <Box component="li" key={step.id} sx={{ borderTop: 1, borderColor: (theme) => alpha(theme.palette.common.white, 0.3) }}>
            <ButtonBase
              onClick={() => onSelect(step.id)}
              aria-current={current ? "step" : undefined}
              sx={{ width: "100%", display: "grid", gridTemplateColumns: "2.5rem 1fr auto", alignItems: "baseline", py: 1.25, textAlign: "left", opacity: current ? 1 : 0.75 }}
            >
              <Typography variant="overline" component="span" aria-hidden>
                {String(index + 1).padStart(2, "0")}
              </Typography>
              <Typography variant="body1" component="span" sx={{ fontWeight: current ? "fontWeightMedium" : "fontWeightRegular" }}>
                {step.name}
              </Typography>
              <Typography variant="body2" component="span">
                {step.score ?? t("entrevista.sinResponder")}
              </Typography>
            </ButtonBase>
          </Box>
        );
      })}
    </Box>
  );
}
