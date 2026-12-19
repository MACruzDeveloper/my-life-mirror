import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormLabel from "@mui/material/FormLabel";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { SPORT_COMPANY, SPORT_CURRENT, SPORT_DAYS, SPORT_INTENSITY, type SportAnswers } from "@modules/sport/domain/SportProfile";
import { useSaveSportProfile } from "./sportQueries";

const DEFAULTS: SportAnswers = { current: "none", daysPerWeek: 2, company: "any", intensity: "gentle" };

/**
 * "Tu punto de partida": cuatro preguntas cerradas. Sin respuestas, el formulario
 * se ve abierto; con ellas, un resumen y "Cambiar". Son preferencias, nunca
 * preguntas de salud. `onSaved`, al guardar: la sección dice qué ha cambiado.
 */
export function StartingPoint({ saved, onSaved }: { saved: SportAnswers | null; onSaved: () => void }) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(saved === null);
  if (saved && !editing) {
    return (
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
        <Typography variant="body2">
          <strong>{t("deporte.partida.titulo")}:</strong>{" "}
          {t("deporte.partida.resumen", {
            actual: t(`deporte.partida.actual.${saved.current}`),
            dias: t(`deporte.partida.dias.${saved.daysPerWeek}`),
            compania: t(`deporte.partida.compania.${saved.company}`),
            intensidad: t(`deporte.partida.intensidad.${saved.intensity}`),
          })}
        </Typography>
        <Button size="small" onClick={() => setEditing(true)}>
          {t("deporte.partida.cambiar")}
        </Button>
      </Box>
    );
  }
  return <StartingPointForm initial={saved ?? DEFAULTS} canCancel={saved !== null} onDone={() => setEditing(false)} onSaved={onSaved} />;
}

function StartingPointForm({ initial, canCancel, onDone, onSaved }: { initial: SportAnswers; canCancel: boolean; onDone: () => void; onSaved: () => void }) {
  const { t } = useTranslation();
  const save = useSaveSportProfile();
  const [answers, setAnswers] = useState<SportAnswers>(initial);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const questions = [
    { field: "current", key: "actual", options: SPORT_CURRENT },
    { field: "daysPerWeek", key: "dias", options: SPORT_DAYS },
    { field: "company", key: "compania", options: SPORT_COMPANY },
    { field: "intensity", key: "intensidad", options: SPORT_INTENSITY },
  ] as const;

  async function handleSubmit(submitEvent: React.FormEvent) {
    submitEvent.preventDefault();
    setSending(true);
    const ok = await save(answers);
    setSending(false);
    setFailed(!ok);
    if (ok) {
      onSaved();
      onDone();
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit} aria-label={t("deporte.partida.titulo")} sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
      <Typography variant="subtitle2" component="h3">
        {t("deporte.partida.titulo")}
      </Typography>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 1.5 }}>
        {questions.map(({ field, key, options }) => (
          <FormControl key={field}>
            <FormLabel id={`sport-${field}`} sx={{ fontSize: "0.875rem" }}>
              {t(`deporte.partida.${key}.pregunta`)}
            </FormLabel>
            <RadioGroup
              row
              aria-labelledby={`sport-${field}`}
              value={String(answers[field])}
              onChange={(changeEvent) => setAnswers({ ...answers, [field]: field === "daysPerWeek" ? Number(changeEvent.target.value) : changeEvent.target.value })}
            >
              {options.map((option) => (
                <FormControlLabel key={option} value={String(option)} control={<Radio size="small" />} label={t(`deporte.partida.${key}.${option}`)} slotProps={{ typography: { variant: "body2" } }} />
              ))}
            </RadioGroup>
          </FormControl>
        ))}
      </Box>
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
        <Button type="submit" variant="contained" color="secondary" disabled={sending}>
          {t("deporte.partida.guardar")}
        </Button>
        {canCancel && (
          <Button type="button" onClick={onDone}>
            {t("deporte.partida.cancelar")}
          </Button>
        )}
      </Box>
      {failed && (
        <Typography variant="body2" color="error" role="alert">
          {t("deporte.partida.error")}
        </Typography>
      )}
      <Typography variant="caption" color="text.secondary">
        {t("deporte.partida.privado")}
      </Typography>
    </Box>
  );
}
