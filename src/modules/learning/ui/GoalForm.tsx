import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { LEARNING_KINDS, LEARNING_STATUSES, type LearningKind, type LearningStatus, MAX_LEARNING_TITLE_LENGTH } from "@modules/learning/domain/LearningGoal";
import { type LearningGoalDto, useLearningGoalActions } from "./learningQueries";

/** Añade un reto o, con `editing`, cambia ese (también su estado). */
export function GoalForm({ editing, onDone }: { editing?: LearningGoalDto; onDone: () => void }) {
  const { t } = useTranslation();
  const { addGoal, updateGoal } = useLearningGoalActions();
  const [kind, setKind] = useState<LearningKind>(editing?.kind ?? "course");
  const [title, setTitle] = useState(editing?.title ?? "");
  const [dueOn, setDueOn] = useState(editing?.dueOn ?? "");
  const [status, setStatus] = useState<LearningStatus>(editing?.status ?? "pending");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<"titulo" | "guardar" | undefined>();
  const heading = t(editing ? "formacion.editarTitulo" : "formacion.anadirTitulo");

  async function handleSubmit(submitEvent: React.FormEvent) {
    submitEvent.preventDefault();
    if (!title.trim()) {
      setError("titulo");
      return;
    }
    setSending(true);
    const input = { kind, title: title.trim(), status, ...(dueOn ? { dueOn } : {}) };
    const saved = editing ? await updateGoal(editing.id, input) : await addGoal(input);
    setSending(false);
    setError(saved ? undefined : "guardar");
    if (!saved) return;
    if (editing) {
      onDone();
      return;
    }
    setTitle("");
    setDueOn("");
    setStatus("pending");
  }

  return (
    <Box component="form" onSubmit={handleSubmit} aria-label={heading} sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
      <Typography variant="subtitle2" component="h3">
        {heading}
      </Typography>
      <TextField
        label={t("formacion.campos.titulo")}
        placeholder={t("formacion.ejemplo")}
        value={title}
        onChange={(changeEvent) => setTitle(changeEvent.target.value)}
        size="small"
        required
        slotProps={{ htmlInput: { maxLength: MAX_LEARNING_TITLE_LENGTH } }}
      />
      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 1.5 }}>
        <TextField select label={t("formacion.campos.tipo")} value={kind} onChange={(changeEvent) => setKind(changeEvent.target.value as LearningKind)} size="small" fullWidth>
          {LEARNING_KINDS.map((option) => (
            <MenuItem key={option} value={option}>
              {t(`formacion.tipos.${option}`)}
            </MenuItem>
          ))}
        </TextField>
        <TextField select label={t("formacion.campos.estado")} value={status} onChange={(changeEvent) => setStatus(changeEvent.target.value as LearningStatus)} size="small" fullWidth>
          {LEARNING_STATUSES.map((option) => (
            <MenuItem key={option} value={option}>
              {t(`formacion.estados.${option}`)}
            </MenuItem>
          ))}
        </TextField>
      </Box>
      <TextField label={t("formacion.campos.fecha")} type="date" value={dueOn} onChange={(changeEvent) => setDueOn(changeEvent.target.value)} size="small" slotProps={{ inputLabel: { shrink: true } }} />
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
        <Button type="submit" variant="contained" color="secondary" disabled={sending}>
          {t(editing ? "formacion.guardar" : "formacion.anadir")}
        </Button>
        {editing && (
          <Button type="button" onClick={onDone}>
            {t("formacion.cancelar")}
          </Button>
        )}
      </Box>
      {error && (
        <Typography variant="body2" color="error" role="alert">
          {t(`formacion.errores.${error}`)}
        </Typography>
      )}
    </Box>
  );
}
