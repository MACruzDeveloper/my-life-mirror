import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router";
import { DECISION_OUTCOMES, REPEAT_ANSWERS, REVIEW_OUTCOMES, type RepeatAnswer, type ReviewOutcome, reviewReading } from "@modules/decisions/domain/Decision";
import { formatDay } from "@modules/recommendations/ui/planDates";
import { ChoiceChips } from "./ChoiceChips";
import { type DecisionDto, useDecisionActions } from "./queries";
import { DEFAULT_REVIEW_PRESET, REVIEW_PRESETS, type ReviewPreset, reviewDayFor } from "./reviewDays";

interface DecisionItemProps {
  decision: DecisionDto;
  /** Toca revisarla: el formulario de revisión, a la vista. */
  due: boolean;
  category?: { name: string; pageKey?: string };
  onDelete: (decision: DecisionDto) => void;
}

/**
 * RF-51: una decisión de la lista. Revisada, muestra lo que dicen juntas las dos
 * respuestas (cómo salió y si se repetiría), sin juzgar; pendiente, cuándo se revisa.
 */
export function DecisionItem({ decision, due, category, onDelete }: DecisionItemProps) {
  const { t, i18n } = useTranslation();
  const [reviewing, setReviewing] = useState(false);
  const reviewed = decision.outcome !== undefined && decision.wouldRepeat !== undefined;
  const details = [t("decisiones.decididaEl", { fecha: formatDay(decision.decidedOn, i18n.language) }), category?.name].filter(Boolean).join(" · ");

  return (
    <Box component="li" sx={{ display: "flex", flexDirection: "column", gap: 1, borderLeft: 3, borderColor: due ? "secondary.main" : "divider", pl: 1.5 }}>
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ overflowWrap: "anywhere" }}>{decision.title}</Typography>
          <Typography variant="caption" color="text.secondary" component="p">
            {details}
          </Typography>
        </Box>
        <IconButton size="small" aria-label={t("decisiones.eliminarNombre", { titulo: decision.title })} onClick={() => onDelete(decision)}>
          <DeleteOutlinedIcon fontSize="small" />
        </IconButton>
      </Box>
      {reviewed ? (
        <Typography variant="body2">
          {t(`decisiones.lecturas.${reviewReading(decision.outcome!, decision.wouldRepeat!)}`)}{" "}
          {category?.pageKey && (
            <Link component={RouterLink} to={`/categorias/${category.pageKey}`}>
              {t("decisiones.mirarNota", { categoria: category.name })}
            </Link>
          )}
        </Typography>
      ) : (
        !due && (
          <Typography variant="body2" color="text.secondary">
            {t("decisiones.seRevisaEl", { fecha: formatDay(decision.reviewOn, i18n.language) })}
          </Typography>
        )
      )}
      {due || reviewing ? (
        <ReviewForm
          decision={decision}
          onReviewed={() => setReviewing(false)}
          onCancel={reviewing ? () => setReviewing(false) : undefined}
        />
      ) : (
        reviewed && (
          <Button size="small" onClick={() => setReviewing(true)} sx={{ alignSelf: "flex-start" }}>
            {t("decisiones.cambiarRevision")}
          </Button>
        )
      )}
    </Box>
  );
}

function ReviewForm({ decision, onReviewed, onCancel }: { decision: DecisionDto; onReviewed: () => void; onCancel?: () => void }) {
  const { t } = useTranslation();
  const { reviewDecision } = useDecisionActions();
  const [outcome, setOutcome] = useState<ReviewOutcome | undefined>(decision.outcome);
  const [wouldRepeat, setWouldRepeat] = useState<RepeatAnswer | undefined>(decision.wouldRepeat);
  const [nextReview, setNextReview] = useState<ReviewPreset>(DEFAULT_REVIEW_PRESET);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const postponing = outcome === "unknown";
  const ready = postponing || (outcome !== undefined && (DECISION_OUTCOMES as readonly string[]).includes(outcome) && wouldRepeat !== undefined);

  async function handleSubmit(submitEvent: React.FormEvent) {
    submitEvent.preventDefault();
    if (!outcome || !ready) return;
    setSending(true);
    const result = await reviewDecision(decision.id, postponing ? { outcome, nextReviewOn: reviewDayFor(nextReview) } : { outcome, wouldRepeat });
    setSending(false);
    setFailed(!result);
    if (result) onReviewed();
  }

  return (
    <Box component="form" onSubmit={handleSubmit} aria-label={t("decisiones.revisar")} sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
      <ChoiceChips label={t("decisiones.comoSalio")} options={REVIEW_OUTCOMES} optionLabel={(option) => t(`decisiones.resultados.${option}`)} selected={outcome ? [outcome] : []} onToggle={(option) => setOutcome(option as ReviewOutcome)} />
      {postponing ? (
        <ChoiceChips label={t("decisiones.campos.revision")} options={REVIEW_PRESETS} optionLabel={(option) => t(`decisiones.plazos.${option}`)} selected={[nextReview]} onToggle={(option) => setNextReview(option as ReviewPreset)} />
      ) : (
        <ChoiceChips label={t("decisiones.repetirPregunta")} options={REPEAT_ANSWERS} optionLabel={(option) => t(`decisiones.repetir.${option}`)} selected={wouldRepeat ? [wouldRepeat] : []} onToggle={(option) => setWouldRepeat(option as RepeatAnswer)} />
      )}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
        <Button type="submit" variant="contained" color="secondary" size="small" disabled={sending || !ready}>
          {t("decisiones.guardarRevision")}
        </Button>
        {onCancel && (
          <Button type="button" size="small" onClick={onCancel}>
            {t("decisiones.cancelar")}
          </Button>
        )}
      </Box>
      {failed && (
        <Typography variant="body2" color="error" role="alert">
          {t("decisiones.errorGuardar")}
        </Typography>
      )}
    </Box>
  );
}
