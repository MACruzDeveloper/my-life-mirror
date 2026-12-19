import { type FormEvent, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Skeleton from "@mui/material/Skeleton";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import CakeOutlinedIcon from "@mui/icons-material/CakeOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import { useTranslation } from "react-i18next";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { IMPORTANT_DATE_KINDS, type ImportantDateKind, MAX_IMPORTANT_DATE_TITLE_LENGTH, isValidDayOfYear, nextOccurrence } from "@modules/family/domain/ImportantDate";
import { dayFromToday } from "@modules/recommendations/ui/planDates";
import { useImportantDateActions, useImportantDates } from "./importantDateQueries";

/** El ancla del aviso de la campana. */
const DATES_ANCHOR = "fechas";
const DAYS = Array.from({ length: 31 }, (_, index) => index + 1);
const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);

/**
 * RF-49 (Familia): "Fechas importantes". Día y mes (nunca el año) y un título
 * privado; la lista va de la más próxima a la más lejana, con lo que falta. La
 * campana avisa una semana antes y el mismo día (`notifications.ts`).
 */
export function ImportantDatesSection() {
  const { t, i18n } = useTranslation();
  const { hash } = useLocation();
  const rootRef = useRef<HTMLDivElement>(null);
  const dates = useImportantDates();
  const { addDate, deleteDate } = useImportantDateActions();
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<ImportantDateKind>("birthday");
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const today = dayFromToday(0);
  const monthName = (value: number) => new Date(2000, value - 1, 1).toLocaleDateString(i18n.language, { month: "long" });
  const list = (Array.isArray(dates.data) ? dates.data : []).map((date) => ({ date, next: nextOccurrence(date.month, date.day, today) })).sort((a, b) => a.next.daysUntil - b.next.daysUntil);

  // Desde el aviso de la campana: cuando ya hay lista, se baja hasta aquí.
  useEffect(() => {
    if (hash === `#${DATES_ANCHOR}` && !dates.isPending) rootRef.current?.scrollIntoView?.({ block: "start" });
  }, [hash, dates.isPending]);

  async function handleSubmit(submitEvent: FormEvent) {
    submitEvent.preventDefault();
    const input = { title: title.trim(), kind, day: Number(day), month: Number(month) };
    if (!input.title || !isValidDayOfYear(input.month, input.day)) return setFailed(true);
    setSending(true);
    const added = await addDate(input);
    setSending(false);
    setFailed(!added);
    if (added) {
      setTitle("");
      setDay("");
      setMonth("");
    }
  }

  function remaining(daysUntil: number): string {
    if (daysUntil === 0) return t("familia.fechas.hoy");
    if (daysUntil === 1) return t("familia.fechas.manana");
    return t("familia.fechas.faltan", { count: daysUntil });
  }

  return (
    <Box ref={rootRef} id={DATES_ANCHOR} sx={{ scrollMarginTop: { xs: 170, sm: 140 } }}>
      <LandingSection icon={CakeOutlinedIcon} title={t("familia.fechas.titulo")} intro={t("familia.fechas.intro")}>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3, p: 2.5, border: 1, borderColor: "divider", bgcolor: "background.paper" }}>
          <Box component="form" onSubmit={handleSubmit} aria-label={t("familia.fechas.nueva")} sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            <Typography variant="subtitle2" component="h3">
              {t("familia.fechas.nueva")}
            </Typography>
            <TextField
              label={t("familia.fechas.nombre")}
              placeholder={t("familia.fechas.ejemplo")}
              value={title}
              onChange={(changeEvent) => setTitle(changeEvent.target.value)}
              size="small"
              required
              slotProps={{ htmlInput: { maxLength: MAX_IMPORTANT_DATE_TITLE_LENGTH } }}
            />
            <TextField select label={t("familia.fechas.tipo")} value={kind} onChange={(changeEvent) => setKind(changeEvent.target.value as ImportantDateKind)} size="small">
              {IMPORTANT_DATE_KINDS.map((option) => (
                <MenuItem key={option} value={option}>
                  {t(`familia.fechas.tipos.${option}`)}
                </MenuItem>
              ))}
            </TextField>
            <Box sx={{ display: "flex", gap: 1.5 }}>
              <TextField select label={t("familia.fechas.dia")} value={day} onChange={(changeEvent) => setDay(changeEvent.target.value)} size="small" required sx={{ flex: 1 }}>
                {DAYS.map((option) => (
                  <MenuItem key={option} value={String(option)}>
                    {option}
                  </MenuItem>
                ))}
              </TextField>
              <TextField select label={t("familia.fechas.mes")} value={month} onChange={(changeEvent) => setMonth(changeEvent.target.value)} size="small" required sx={{ flex: 2 }}>
                {MONTHS.map((option) => (
                  <MenuItem key={option} value={String(option)}>
                    {monthName(option)}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
            <Button type="submit" variant="contained" color="secondary" disabled={sending} sx={{ alignSelf: { sm: "flex-start" } }}>
              {t("familia.fechas.anadir")}
            </Button>
            {failed && (
              <Typography variant="body2" color="error" role="alert">
                {t("familia.fechas.error")}
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary">
              {t("familia.fechas.privacidad")}
            </Typography>
          </Box>
          <Box>
            {dates.isPending ? (
              <Box aria-hidden sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {[0, 1, 2].map((row) => (
                  <Skeleton key={row} variant="rectangular" height={40} />
                ))}
              </Box>
            ) : list.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                {t("familia.fechas.ninguna")}
              </Typography>
            ) : (
              <Box component="ul" aria-label={t("familia.fechas.titulo")} sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column", gap: 1 }}>
                {list.map(({ date, next }) => (
                  <Box component="li" key={date.id} sx={{ display: "flex", alignItems: "center", gap: 1, borderLeft: 3, borderColor: next.daysUntil <= 7 ? "secondary.main" : "divider", pl: 1.5 }}>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
                        {date.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" component="p">
                        {t(`familia.fechas.tipos.${date.kind}`)} · {new Date(2000, date.month - 1, date.day).toLocaleDateString(i18n.language, { day: "numeric", month: "long" })} · {remaining(next.daysUntil)}
                      </Typography>
                    </Box>
                    <IconButton size="small" aria-label={t("familia.fechas.borrar", { titulo: date.title })} onClick={() => void deleteDate(date.id).then((deleted) => setFailed(!deleted))}>
                      <DeleteOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Box>
                ))}
              </Box>
            )}
          </Box>
        </Box>
      </LandingSection>
    </Box>
  );
}
