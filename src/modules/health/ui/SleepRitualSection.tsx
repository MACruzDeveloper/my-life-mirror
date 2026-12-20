import { useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import BedtimeOutlinedIcon from "@mui/icons-material/BedtimeOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import NightsStayOutlinedIcon from "@mui/icons-material/NightsStayOutlined";
import { useTranslation } from "react-i18next";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { ActivateFirst } from "@modules/agenda/ui/favorites/ActivateFirst";
import { MAX_RITUAL_LABEL_LENGTH, MAX_RITUAL_STEPS, type RitualStep, isRitualTime } from "@modules/health/domain/SleepRitual";
import { HEALTH_CONTENT } from "@modules/health/domain/healthContent";

/**
 * RF-49 (Salud): "Tu ritual para dormir". Los pasos de la noche con su hora,
 * un ejemplo para empezar (el del autor) y consejos de sueño. Se guarda al
 * pulsar Guardar, solo con Salud activa; el servidor lo devuelve ordenado.
 */
export function SleepRitualSection({ saved, canSave, onSave }: { saved: RitualStep[]; canSave: boolean; onSave: (steps: RitualStep[]) => Promise<boolean> }) {
  const { t } = useTranslation();
  // `null`: sin cambios, se ve lo guardado.
  const [draft, setDraft] = useState<RitualStep[] | null>(null);
  const [status, setStatus] = useState<"saved" | "failed" | null>(null);
  const [saving, setSaving] = useState(false);
  const steps = draft ?? saved;
  const valid = steps.every((step) => isRitualTime(step.time) && step.label.trim().length > 0);

  function edit(next: RitualStep[]) {
    setStatus(null);
    setDraft(next);
  }

  function change(index: number, patch: Partial<RitualStep>) {
    edit(steps.map((step, position) => (position === index ? { ...step, ...patch } : step)));
  }

  async function save() {
    setSaving(true);
    const ok = await onSave(steps.map((step) => ({ time: step.time, label: step.label.trim() })));
    setSaving(false);
    setStatus(ok ? "saved" : "failed");
    if (ok) setDraft(null);
  }

  const template = HEALTH_CONTENT.ritualTemplate.map(({ time, step }) => ({ time, label: t(`salud.ritual.ejemplo.${step}`) }));

  return (
    <LandingSection icon={BedtimeOutlinedIcon} title={t("salud.ritual.titulo")} intro={t("salud.ritual.intro")}>
      <Box sx={{ p: 2, border: 1, borderColor: "divider", borderLeft: 4, borderLeftColor: "secondary.main", borderRadius: 2, bgcolor: "background.paper" }}>
        {steps.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {t("salud.ritual.vacio")}
          </Typography>
        ) : (
          <Box component="ol" aria-label={t("salud.ritual.pasos")} sx={{ listStyle: "none", p: 0, m: 0, mb: 2, display: "flex", flexDirection: "column", gap: 1.5 }}>
            {steps.map((step, index) => (
              // En móvil, la hora y quitar en una línea y el texto debajo, a todo lo ancho; desde sm, todo en una.
              <Box component="li" key={index} sx={{ display: "grid", gridTemplateColumns: { xs: "1fr auto", sm: "auto 1fr auto" }, gridTemplateAreas: { xs: '"time remove" "label label"', sm: '"time label remove"' }, alignItems: "center", gap: 1 }}>
                <TextField
                  type="time"
                  size="small"
                  value={step.time}
                  onChange={(event) => change(index, { time: event.target.value })}
                  error={!isRitualTime(step.time)}
                  slotProps={{ htmlInput: { "aria-label": t("salud.ritual.hora", { numero: index + 1 }) } }}
                  sx={{ gridArea: "time", width: 150 }}
                />
                <TextField
                  size="small"
                  fullWidth
                  value={step.label}
                  sx={{ gridArea: "label" }}
                  onChange={(event) => change(index, { label: event.target.value })}
                  placeholder={t("salud.ritual.quePlaceholder")}
                  slotProps={{ htmlInput: { maxLength: MAX_RITUAL_LABEL_LENGTH, "aria-label": t("salud.ritual.que", { numero: index + 1 }) } }}
                />
                <IconButton aria-label={t("salud.ritual.quitar", { numero: index + 1 })} onClick={() => edit(steps.filter((_, position) => position !== index))} sx={{ gridArea: "remove" }}>
                  <DeleteOutlineOutlinedIcon fontSize="small" />
                </IconButton>
              </Box>
            ))}
          </Box>
        )}
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          <Button size="small" startIcon={<AddOutlinedIcon />} disabled={steps.length >= MAX_RITUAL_STEPS} onClick={() => edit([...steps, { time: "22:00", label: "" }])} sx={{ textTransform: "none" }}>
            {t("salud.ritual.anadir")}
          </Button>
          <Button size="small" startIcon={<NightsStayOutlinedIcon />} onClick={() => edit(template)} sx={{ textTransform: "none" }}>
            {t("salud.ritual.usarEjemplo")}
          </Button>
          <Box sx={{ flexGrow: 1 }} />
          {canSave && (
            <Button variant="contained" color="secondary" size="small" disabled={draft === null || !valid || saving} onClick={() => void save()}>
              {t("salud.ritual.guardar")}
            </Button>
          )}
        </Box>
        <Typography role="status" variant="body2" color={status === "failed" ? "error" : "text.secondary"} sx={{ mt: 1, minHeight: "1.5em" }}>
          {status === "saved" ? t("salud.ritual.guardado") : status === "failed" ? t("salud.ritual.error") : ""}
        </Typography>
        {!canSave && <ActivateFirst />}
      </Box>

      <Typography variant="subtitle1" component="h3" sx={{ mt: 3, mb: 1, fontWeight: 600 }}>
        {t("salud.ritual.consejosTitulo")}
      </Typography>
      <Box component="ul" sx={{ m: 0, pl: 2.5, display: "flex", flexDirection: "column", gap: 0.75 }}>
        {HEALTH_CONTENT.sleepTips.map((tip) => (
          <Typography component="li" variant="body2" key={tip}>
            {t(`salud.ritual.consejos.${tip}`)}
          </Typography>
        ))}
      </Box>
      <Alert severity="info" sx={{ mt: 2 }}>
        {t("salud.ritual.siDura")}
      </Alert>
    </LandingSection>
  );
}
