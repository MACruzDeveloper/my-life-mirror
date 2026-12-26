import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import { useTranslation } from "react-i18next";
import { revealSection } from "./revealSection";

/**
 * Qué pasó con una respuesta: guardada, solo en la pantalla (la categoría sin activar) o
 * fallida. Lo dice quien guarda, al terminar: al pulsar quizá aún no se sabía si la
 * categoría estaba activa (se pulsó antes de que llegaran las categorías).
 */
export type ChoiceOutcome = "saved" | "local" | "failed";

/** Lo que ha cambiado en la página con la última respuesta, y el bloque al que llevar. */
export interface ChoiceEffect {
  message: string;
  target?: string;
  linkLabel?: string;
}

/**
 * RF-49: la respuesta a una pregunta de una página ("Tu familia", "Cómo quieres
 * ayudar"...). Al guardar, dice qué ha cambiado y lleva al bloque, que se
 * resalta; si falla, el error. Lo lee el lector de pantalla (`role="status"`).
 * Ocupa siempre su línea: aparecer no mueve lo de debajo.
 */
export function ChoiceFeedback({ failed, errorText, effect }: { failed: boolean; errorText: string; effect: ChoiceEffect | null }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const target = effect?.target;
  return (
    <Typography role="status" component="div" variant="body2" color={failed ? "error" : "text.secondary"} sx={{ mt: 1, minHeight: "1.5em", display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 1, rowGap: 0.5 }}>
      {failed
        ? errorText
        : effect && (
            <>
              <CheckCircleOutlineIcon fontSize="small" color="success" aria-hidden />
              <span>
                {t("paginasCategoria.guardado")} {effect.message}
              </span>
              {target && (
                <Link component="button" type="button" variant="body2" color="secondary" onClick={() => revealSection(target, theme.palette.secondary.main)} sx={{ display: "inline-flex", alignItems: "center", gap: 0.25 }}>
                  {effect.linkLabel}
                  <ArrowDownwardIcon fontSize="inherit" aria-hidden />
                </Link>
              )}
            </>
          )}
    </Typography>
  );
}

/** "Para ti": en una tarjeta que sale antes por lo que la persona ha respondido. */
export function ForYouTag() {
  const { t } = useTranslation();
  return (
    <Typography variant="caption" sx={{ color: "accent.text", fontWeight: 600 }}>
      {t("paginasCategoria.paraTi")}
    </Typography>
  );
}
