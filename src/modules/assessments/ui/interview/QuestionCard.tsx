import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { Link as RouterLink } from "react-router";
import { useTranslation } from "react-i18next";
import type { CategoryQuestionProps } from "./CategoryQuestion";
import { FIGURE_SIZE } from "@shared/ui/theme";
import { CategoryExtras, QuestionText, ScoreScale } from "./questionParts";

/** La tarjeta clara sobre la foto del capítulo: Linen, cuadrada, con borde fino. */
const CARD_SX = { bgcolor: "background.default", color: "text.primary", border: 1, borderColor: "divider" } as const;

/** El ancho que la pregunta deja libre a su derecha para el número grande: el de «10» en `figure`, y un respiro. */
const SCORE_FIGURE_SPACE = `calc(${FIGURE_SIZE} * 1.1)`;

/** Su cabecera: una etiqueta en mayúsculas («FINANZAS · 1 DE 4»), separada por una línea. */
function CardLabel({ children }: { children: string }) {
  return (
    <Box sx={{ px: { xs: 2, sm: 3 }, py: 1.5, borderBottom: 1, borderColor: "divider" }}>
      <Typography variant="overline" component="p">
        {children}
      </Typography>
    </Box>
  );
}

interface QuestionCardProps extends Omit<CategoryQuestionProps, "justAdded" | "lastUpdate"> {
  position: number;
  total: number;
  /** Pasar a la siguiente (o al final): tras guardar, o sin guardar si no había cambios. */
  onNext: () => void;
}

/**
 * La primera entrevista, una categoría cada vez (UX-07), como una conversación dentro de una tarjeta: la
 * pregunta a la izquierda, la escala y, al elegir, la respuesta a la derecha; debajo, lo opcional. «Guardar y
 * seguir» guarda esta y pasa a la siguiente; «Saltar por ahora», sin guardar (se puede volver desde la lista).
 */
export function QuestionCard({ position, total, onNext, scoreChanged, saveStatus, onScore, onSave, ...extrasProps }: QuestionCardProps) {
  const { t } = useTranslation();
  const { category, label, score } = extrasProps;
  const isUnanswered = score === undefined;
  const hasChanges = !isUnanswered && scoreChanged;
  const isSaving = saveStatus?.kind === "saving";
  const isLast = position === total;

  async function continueFlow() {
    if (!hasChanges || (await onSave(category.id))) onNext();
  }

  // Sin puntuación, el botón (desactivado) ya dice lo que hará; con ella guardada y sin cambios, solo pasa.
  const continueLabel = hasChanges || isUnanswered ? (isLast ? "entrevista.guardarYTerminar" : "entrevista.guardarYSeguir") : isLast ? "entrevista.terminar" : "entrevista.seguir";

  return (
    <Box id={`pregunta-${category.id}`} className="mlm-step-in" sx={CARD_SX}>
      <CardLabel>{t("entrevista.categoriaDe", { categoria: label.name, n: position, total })}</CardLabel>
      <Box sx={{ p: { xs: 2, sm: 3 }, display: "flex", flexDirection: "column", gap: 2 }}>
        {/* El número elegido, a tamaño de cartel, va por encima en la esquina (absoluto: no empuja la escala hacia
            abajo ni deja un hueco); la pregunta le deja su sitio a la derecha. Lo anuncia ya el botón marcado de la
            escala: el número es solo para verlo. */}
        <Box sx={{ position: "relative", containerType: "inline-size", display: "flex", flexDirection: "column", gap: 2 }}>
          <Box sx={{ mr: SCORE_FIGURE_SPACE, border: 1, borderColor: "divider", px: 2, py: 1.5 }}>
            <QuestionText label={label} />
          </Box>
          <ScoreScale label={label} score={score} onPick={(value) => onScore(category.id, value)} />
          <Typography variant="figure" component="p" aria-hidden sx={{ position: "absolute", top: { xs: 0, md: "-1rem" }, right: 0, m: 0, lineHeight: 0.8, pointerEvents: "none", color: "secondary.main", visibility: isUnanswered ? "hidden" : "visible" }}>
            {score ?? 0}
          </Typography>
        </Box>
        <Box>
          <CategoryExtras {...extrasProps} />
        </Box>
        {saveStatus?.kind === "error" && <Alert severity="error">{saveStatus.message}</Alert>}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mt: 1 }}>
          <Button variant="contained" color="secondary" size="large" fullWidth disabled={isUnanswered || isSaving} onClick={() => void continueFlow()}>
            {isSaving ? t("entrevista.guardando") : t(continueLabel)}
          </Button>
          {isUnanswered && (
            <Button variant="text" onClick={onNext}>
              {t("entrevista.saltar")}
            </Button>
          )}
        </Box>
      </Box>
    </Box>
  );
}

/** Al pasar la última: el cierre y el camino al panel. Las que se saltaron siguen en la lista. */
export function QuestionsDone({ pending }: { pending: boolean }) {
  const { t } = useTranslation();
  return (
    <Box className="mlm-step-in" sx={CARD_SX}>
      <CardLabel>{t("entrevista.pasoPreguntas")}</CardLabel>
      <Box sx={{ p: { xs: 2, sm: 3 }, display: "flex", flexDirection: "column", gap: 2 }}>
        <Typography variant="h3" component="p">
          {t("entrevista.terminadoTitulo")}
        </Typography>
        <Typography variant="body1">{t("entrevista.gracias")}</Typography>
        {pending && (
          <Typography variant="body2" color="text.secondary">
            {t("entrevista.terminadoSaltadas")}
          </Typography>
        )}
        <Button component={RouterLink} to="/inicio" variant="contained" color="secondary" size="large" fullWidth>
          {t("entrevista.verPanel")}
        </Button>
      </Box>
    </Box>
  );
}
