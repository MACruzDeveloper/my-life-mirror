import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { ALTERNATIVES_ANSWERS, type AlternativesAnswer, DECISION_FEELINGS, DECISION_INFLUENCES, MAX_DECISION_TITLE_LENGTH } from "@modules/decisions/domain/Decision";
import { useCategories } from "@modules/categories/ui/queries";
import { useCategoryLabel } from "@modules/categories/ui/categoryLabels";
import { dayFromToday } from "@shared/domain/localDays";
import { ChoiceChips } from "./ChoiceChips";
import { useDecisionActions } from "./queries";
import { DEFAULT_REVIEW_PRESET, REVIEW_PRESETS, type ReviewPreset, reviewDayFor } from "./reviewDays";

const CUSTOM = "custom";
type ReviewChoice = ReviewPreset | typeof CUSTOM;

/** Una sola opción marcada; pulsar la marcada la desmarca. */
const toggleOne = (current: string | undefined, option: string) => (current === option ? undefined : option);

/**
 * RF-51: apuntar una decisión. Solo el título es obligatorio (y la revisión,
 * que por defecto es en un mes); lo demás son respuestas cerradas. Los días se
 * cuentan en la zona horaria de quien escribe. Desde «Ayúdame a decidir» llega
 * con el título ya escrito.
 */
export function DecisionForm({ onSaved, onCancel, initialTitle = "" }: { onSaved: () => void; onCancel: () => void; initialTitle?: string }) {
  const { t } = useTranslation();
  const { addDecision } = useDecisionActions();
  const categories = (useCategories().data ?? []).filter((category) => category.status === "active");
  const { categoryLabel } = useCategoryLabel();
  const today = dayFromToday(0);
  const [title, setTitle] = useState(initialTitle);
  const [decidedOn, setDecidedOn] = useState(today);
  const [categoryId, setCategoryId] = useState("");
  const [influences, setInfluences] = useState<string[]>([]);
  const [feeling, setFeeling] = useState<string>();
  const [alternatives, setAlternatives] = useState<string>();
  const [review, setReview] = useState<ReviewChoice>(DEFAULT_REVIEW_PRESET);
  const [customDay, setCustomDay] = useState("");
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleSubmit(submitEvent: React.FormEvent) {
    submitEvent.preventDefault();
    const reviewOn = review === CUSTOM ? customDay : reviewDayFor(review);
    if (!title.trim() || !decidedOn || !reviewOn) return;
    setSending(true);
    const added = await addDecision({
      title: title.trim(),
      decidedOn,
      reviewOn,
      ...(categoryId ? { categoryId } : {}),
      influences,
      ...(feeling ? { feeling } : {}),
      ...(alternatives ? { alternatives: alternatives as AlternativesAnswer } : {}),
    });
    setSending(false);
    setFailed(!added);
    if (added) onSaved();
  }

  return (
    <Box component="form" onSubmit={handleSubmit} aria-label={t("decisiones.nueva")} sx={{ display: "flex", flexDirection: "column", gap: 2, p: 2.5, border: 1, borderColor: "divider", bgcolor: "background.paper" }}>
      <TextField label={t("decisiones.campos.titulo")} value={title} onChange={(changeEvent) => setTitle(changeEvent.target.value)} size="small" required slotProps={{ htmlInput: { maxLength: MAX_DECISION_TITLE_LENGTH } }} />
      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 1.5 }}>
        <TextField type="date" label={t("decisiones.campos.fecha")} value={decidedOn} onChange={(changeEvent) => setDecidedOn(changeEvent.target.value)} size="small" required fullWidth slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: today } }} />
        <TextField select label={t("decisiones.campos.categoria")} value={categoryId} onChange={(changeEvent) => setCategoryId(changeEvent.target.value)} size="small" fullWidth>
          <MenuItem value="">{t("decisiones.campos.sinCategoria")}</MenuItem>
          {categories.map((category) => (
            <MenuItem key={category.id} value={category.id}>
              {categoryLabel(category.catalogId).name || category.name}
            </MenuItem>
          ))}
        </TextField>
      </Box>
      <ChoiceChips
        label={t("decisiones.campos.influencias")}
        options={DECISION_INFLUENCES}
        optionLabel={(option) => t(`decisiones.influenciasOpciones.${option}`)}
        selected={influences}
        onToggle={(option) => setInfluences((current) => (current.includes(option) ? current.filter((key) => key !== option) : [...current, option]))}
      />
      <ChoiceChips label={t("decisiones.campos.sentimiento")} options={DECISION_FEELINGS} optionLabel={(option) => t(`decisiones.sentimientos.${option}`)} selected={feeling ? [feeling] : []} onToggle={(option) => setFeeling((current) => toggleOne(current, option))} />
      <ChoiceChips label={t("decisiones.campos.alternativas")} options={ALTERNATIVES_ANSWERS} optionLabel={(option) => t(`decisiones.alternativasOpciones.${option}`)} selected={alternatives ? [alternatives] : []} onToggle={(option) => setAlternatives((current) => toggleOne(current, option))} />
      <ChoiceChips label={t("decisiones.campos.revision")} options={[...REVIEW_PRESETS, CUSTOM]} optionLabel={(option) => t(`decisiones.plazos.${option}`)} selected={[review]} onToggle={(option) => setReview(option as ReviewChoice)} />
      {review === CUSTOM && (
        <TextField type="date" label={t("decisiones.campos.fechaRevision")} value={customDay} onChange={(changeEvent) => setCustomDay(changeEvent.target.value)} size="small" required slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: dayFromToday(1) } }} sx={{ maxWidth: { sm: 240 } }} />
      )}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
        <Button type="submit" variant="contained" color="secondary" disabled={sending}>
          {t("decisiones.apuntar")}
        </Button>
        <Button type="button" onClick={onCancel}>
          {t("decisiones.cancelar")}
        </Button>
      </Box>
      {failed && (
        <Typography variant="body2" color="error" role="alert">
          {t("decisiones.errorGuardar")}
        </Typography>
      )}
    </Box>
  );
}
