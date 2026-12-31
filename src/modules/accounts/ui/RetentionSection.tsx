import { useId, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import FormControlLabel from "@mui/material/FormControlLabel";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { RETENTION_MONTHS, type RetentionMonths } from "@modules/accounts/domain/DataRetention";
import { NOTIFICATIONS_KEY } from "@modules/panel/ui/notifications/notificationQueries";
import { formatDay } from "@modules/recommendations/ui/planDates";
import { RETENTION_KEY, useRetention, type RetentionResponse } from "./queries";

const NEVER = "nunca";

/**
 * SEC-07 en *Privacidad y datos*: cuánto se guardan las notas, experiencias y decisiones (3, 6 o 12
 * meses, o nunca), qué no caduca y que una cuenta sin usar en 12 meses se puede borrar. El cambio es
 * optimista; después se vuelven a pedir los avisos, que dependen del plazo.
 */
export function RetentionSection() {
  const { t, i18n } = useTranslation();
  const labelId = useId();
  const queryClient = useQueryClient();
  const retention = useRetention();
  const [error, setError] = useState(false);

  if (!retention.data) return null;
  const { months, graceUntil } = retention.data;
  const firstDeletion = graceUntil && months !== null && new Date(graceUntil) > new Date() ? graceUntil.slice(0, 10) : undefined;

  async function change(value: string) {
    const next: RetentionMonths | null = value === NEVER ? null : (Number(value) as RetentionMonths);
    const previous = queryClient.getQueryData<RetentionResponse>(RETENTION_KEY);
    setError(false);
    queryClient.setQueryData<RetentionResponse>(RETENTION_KEY, (current) => (current ? { ...current, months: next } : current));
    try {
      const response = await fetch("/api/accounts/retention", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ months: next }) });
      if (!response.ok) throw new Error("rejected");
      void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
    } catch {
      queryClient.setQueryData(RETENTION_KEY, previous);
      setError(true);
    }
  }

  return (
    <Box component="section" aria-labelledby={labelId} sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
      <Typography id={labelId} variant="h2">
        {t("datos.caducidadTitulo")}
      </Typography>
      <Typography variant="body2">{t("datos.caducidadTexto")}</Typography>
      <RadioGroup row aria-label={t("datos.caducidadEtiqueta")} value={months === null ? NEVER : String(months)} onChange={(event) => void change(event.target.value)}>
        {[...RETENTION_MONTHS.map(String), NEVER].map((option) => (
          <FormControlLabel key={option} value={option} control={<Radio size="small" />} label={t(`datos.caducidadOpciones.${option}`)} />
        ))}
      </RadioGroup>
      {firstDeletion && <Typography variant="body2">{t("datos.caducidadDesde", { fecha: formatDay(firstDeletion, i18n.language) })}</Typography>}
      <Typography variant="body2">{t("datos.caducidadQueSigue")}</Typography>
      <Typography variant="body2">{t("datos.caducidadAviso")}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {t("datos.caducidadInactiva")}
      </Typography>
      {error && <Alert severity="error">{t("datos.iaError")}</Alert>}
    </Box>
  );
}
