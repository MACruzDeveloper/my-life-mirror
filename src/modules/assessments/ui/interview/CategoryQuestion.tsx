import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { keyframes } from "@mui/material/styles";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import { useTranslation } from "react-i18next";
import interviewerAvatar from "../../../../assets/avatars/interviewer.webp";
import userAvatar from "../../../../assets/avatars/user.svg";
import { scoreBand } from "../scoreBand";
import { Bubble, PendingBadge } from "./Bubble";
import { PENDING_COLORS } from "./pendingColors";
import { CategoryExtras, QuestionText, ScoreScale, type CategoryExtrasProps } from "./questionParts";
import { avatarSrc } from "@shared/ui/components/UserAvatar";
import { useOptionalSession } from "@shared/ui/context/SessionContext";
import { NEUTRAL } from "@shared/ui/theme";

export type { TagFeedback } from "./questionParts";

/** Entrada de una pregunta recién añadida: de la derecha, solo con transform y opacity (las baratas de animar). */
const slideIn = keyframes`
  from { opacity: 0; transform: translateX(48px); }
  to { opacity: 1; transform: none; }
`;

export type CategorySaveStatus = { kind: "saving" } | { kind: "saved" } | { kind: "error"; message: string };

export interface LastUpdate {
  recordedAt: string;
  score: number;
  previousScore?: number;
}

export interface CategoryQuestionProps extends CategoryExtrasProps {
  /** Añadida en esta visita (UX-06): entra con una animación breve. */
  justAdded?: boolean;
  /** La puntuación que se ve no es la guardada. */
  scoreChanged: boolean;
  lastUpdate?: LastUpdate;
  saveStatus?: CategorySaveStatus;
  onScore: (categoryId: string, score: number) => void;
  /** Guarda la puntuación de esta categoría. */
  onSave: (categoryId: string) => Promise<boolean>;
}

/**
 * Una categoría de la entrevista al actualizar (RF-10): la pregunta con sus ejemplos, la puntuación con su
 * propio "Guardar" (UX-05) y, debajo, lo opcional (`CategoryExtras`). La primera vez, en su lugar, `QuestionCard`.
 */
export function CategoryQuestion({ justAdded = false, scoreChanged, lastUpdate, saveStatus, onScore, onSave, ...extrasProps }: CategoryQuestionProps) {
  const { category, label, score } = extrasProps;
  const { t, i18n } = useTranslation();
  // RF-26: si la persona eligió un avatar, es el suyo el que habla; si no, el dibujo genérico.
  const chosenAvatarKey = useOptionalSession()?.avatarKey;
  const isUnanswered = score === undefined;
  const isSaving = saveStatus?.kind === "saving";
  const hasChanges = !isUnanswered && scoreChanged;
  const formatDate = (isoDate: string) => new Date(isoDate).toLocaleDateString(i18n.language, { day: "numeric", month: "long", year: "numeric" });

  return (
    <Box
      id={`pregunta-${category.id}`}
      data-just-added={justAdded || undefined}
      sx={{
        ...(justAdded && { animation: `${slideIn} 420ms cubic-bezier(0.2, 0.8, 0.2, 1) both` }),
        "@media (prefers-reduced-motion: reduce)": { animation: "none" },
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
        // Al saltar a una pregunta, que no quede bajo la cabecera fija (48 px compacta).
        // Bajo la cabecera compacta y la barra fija de accesos (UX-12).
        scrollMarginTop: 112,
        pl: 1.5,
        // Mismo ancho de borde siempre, para que contestar no desplace nada.
        borderLeft: "3px solid",
        borderColor: isUnanswered ? PENDING_COLORS.border : "transparent",
      }}
    >
      <Bubble side="left" avatar={interviewerAvatar} alt={t("entrevista.entrevistador")}>
        <QuestionText label={label} badge={isUnanswered ? <PendingBadge label={t("entrevista.sinResponder")} /> : undefined} />
        {/* UX-05: lo último que se guardó de esta categoría (el historial completo está en Resultados). */}
        {lastUpdate && (
          <Box data-last-update sx={{ mt: 1, pt: 1, borderTop: `1px dashed ${NEUTRAL[300]}` }}>
            <Typography variant="caption" color="text.secondary" component="p">
              {t("entrevista.ultimaActualizacion", {
                fecha: formatDate(lastUpdate.recordedAt),
                cambio: lastUpdate.previousScore !== undefined ? `${lastUpdate.previousScore} → ${lastUpdate.score}` : String(lastUpdate.score),
              })}
            </Typography>
          </Box>
        )}
      </Bubble>
      <Bubble side="right" avatar={chosenAvatarKey ? avatarSrc(chosenAvatarKey) : userAvatar} alt={t("entrevista.tu")} band={isUnanswered ? undefined : scoreBand(score)}>
        {/* UX-05: el "Guardar" de la categoría, a la derecha de su puntuación (debajo si no cabe). */}
        <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", columnGap: 2, rowGap: 1 }}>
          <ScoreScale label={label} score={score} onPick={(value) => onScore(category.id, value)} />
          <Button variant="contained" size="small" aria-label={t("entrevista.guardarCategoria", { categoria: label.name })} disabled={!hasChanges || isSaving} onClick={() => void onSave(category.id)}>
            {isSaving ? t("entrevista.guardando") : t("entrevista.guardar")}
          </Button>
          {/* Se quita en cuanto la categoría vuelve a tener cambios sin guardar. */}
          {saveStatus?.kind === "saved" && !hasChanges && (
            <Typography role="status" variant="body2" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, color: "success.dark" }}>
              <CheckCircleOutlineIcon fontSize="small" />
              {t("entrevista.guardadoAhora")}
            </Typography>
          )}
        </Box>
        <CategoryExtras {...extrasProps} />
        {saveStatus?.kind === "error" && (
          <Alert severity="error" sx={{ mt: 1 }}>
            {saveStatus.message}
          </Alert>
        )}
      </Bubble>
    </Box>
  );
}
