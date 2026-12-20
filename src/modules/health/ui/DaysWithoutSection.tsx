import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import TimerOutlinedIcon from "@mui/icons-material/TimerOutlined";
import { useTranslation } from "react-i18next";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { ActivateFirst } from "@modules/agenda/ui/favorites/ActivateFirst";
import { HEALTH_HABITS } from "@modules/health/domain/HealthHabits";
import { counterSummary } from "@modules/health/domain/HabitCounter";
import type { HabitCounterData } from "./healthQueries";

/** Hoy en el día de la persona, "YYYY-MM-DD" (no en UTC). */
function localToday(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

interface Actions {
  start: (input: { habitKey: string; startedOn: string; dailyCostCents?: number }) => Promise<boolean>;
  slip: (habitKey: string, on: string) => Promise<boolean>;
  remove: (habitKey: string) => Promise<boolean>;
}

/** Un contador: los días sin, la racha y lo ahorrado; una recaída se apunta y no lo pone a cero. */
function CounterCard({ counter, today, actions, onFailed }: { counter: HabitCounterData; today: string; actions: Actions; onFailed: () => void }) {
  const { t, i18n } = useTranslation();
  const summary = counterSummary(counter, today);
  const money = new Intl.NumberFormat(i18n.language, { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  const name = t(`salud.diasSin.nombres.${counter.habitKey}`);
  const slippedToday = counter.slips.includes(today);

  return (
    <Box component="li" aria-label={name} sx={{ display: "flex", flexDirection: "column", gap: 1, p: 2, border: 1, borderColor: "divider", borderTop: 3, borderTopColor: "secondary.main", borderRadius: 2, bgcolor: "background.paper" }}>
      <Typography variant="subtitle2" component="h3">
        {name}
      </Typography>
      <Typography component="p" sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
        <Box component="span" sx={{ fontSize: "2.25rem", fontWeight: 700, color: "secondary.main", lineHeight: 1 }}>
          {summary.daysWithout}
        </Box>
        <span>{t("salud.diasSin.dias", { count: summary.daysWithout })}</span>
      </Typography>
      {/* Sin recaídas, el número grande ya lo dice todo; con ellas, la racha desde la última. */}
      {counter.slips.length > 0 && (
        <Typography variant="body2" color="text.secondary">
          {t("salud.diasSin.racha", { count: summary.streak })}
        </Typography>
      )}
      {counter.dailyCostCents !== undefined && counter.dailyCostCents > 0 && <Typography variant="body2">{t("salud.diasSin.ahorrado", { cantidad: money.format(summary.savedCents / 100) })}</Typography>}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: "auto", pt: 1 }}>
        <Button size="small" variant="outlined" color="secondary" disabled={slippedToday} onClick={async () => (await actions.slip(counter.habitKey, today)) || onFailed()} sx={{ textTransform: "none" }}>
          {slippedToday ? t("salud.diasSin.recaidaApuntada") : t("salud.diasSin.recaida")}
        </Button>
        <Button size="small" color="inherit" onClick={async () => (await actions.remove(counter.habitKey)) || onFailed()} sx={{ textTransform: "none" }}>
          {t("salud.diasSin.quitar")}
        </Button>
      </Box>
    </Box>
  );
}

/**
 * RF-49 (Salud, fase 2): «Días sin». Un contador por cada hábito que se quiere
 * dejar, con lo ahorrado si se dice cuánto se gastaba. Una recaída resta su día
 * y empieza otra racha, pero no borra lo conseguido (decisión del autor). Solo
 * con Salud activa.
 */
export function DaysWithoutSection({ counters, changing, canSave, actions }: { counters: HabitCounterData[]; changing: readonly string[]; canSave: boolean; actions: Actions }) {
  const { t } = useTranslation();
  const today = localToday();
  const available = HEALTH_HABITS.filter((habit) => habit.kind === "change" && !counters.some((counter) => counter.habitKey === habit.key))
    // Primero lo que ha marcado en «Lo que te gustaría cambiar».
    .sort((a, b) => Number(changing.includes(b.key)) - Number(changing.includes(a.key)));
  const [habitKey, setHabitKey] = useState("");
  const [startedOn, setStartedOn] = useState(today);
  const [cost, setCost] = useState("");
  const [failed, setFailed] = useState(false);
  const chosen = available.find((habit) => habit.key === habitKey) ?? available[0];
  const costCents = cost.trim() === "" ? undefined : Math.round(Number(cost.replace(",", ".")) * 100);
  const valid = chosen !== undefined && startedOn !== "" && startedOn <= today && (costCents === undefined || (Number.isFinite(costCents) && costCents >= 0 && costCents <= 10_000));

  async function start() {
    if (!chosen) return;
    setFailed(false);
    const ok = await actions.start({ habitKey: chosen.key, startedOn, ...(chosen.money && costCents !== undefined ? { dailyCostCents: costCents } : {}) });
    setFailed(!ok);
    if (ok) {
      setHabitKey("");
      setCost("");
      setStartedOn(today);
    }
  }

  return (
    <LandingSection icon={TimerOutlinedIcon} title={t("salud.diasSin.titulo")} intro={t("salud.diasSin.intro")}>
      {!canSave ? (
        <ActivateFirst />
      ) : (
        <>
          {counters.length > 0 && (
            <Box component="ul" aria-label={t("salud.diasSin.tusContadores")} sx={{ listStyle: "none", p: 0, m: 0, mb: 3, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3, 1fr)" }, gap: 2 }}>
              {counters.map((counter) => (
                <CounterCard key={counter.habitKey} counter={counter} today={today} actions={actions} onFailed={() => setFailed(true)} />
              ))}
            </Box>
          )}
          {chosen && (
            <Box
              component="form"
              aria-label={t("salud.diasSin.empezarTitulo")}
              onSubmit={(event) => {
                event.preventDefault();
                void start();
              }}
              sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, flexWrap: "wrap", alignItems: { sm: "flex-start" }, gap: 1.5 }}
            >
              <TextField select size="small" label={t("salud.diasSin.que")} value={chosen.key} onChange={(event) => setHabitKey(event.target.value)} sx={{ minWidth: 220 }}>
                {available.map((habit) => (
                  <MenuItem key={habit.key} value={habit.key}>
                    {t(`salud.diasSin.nombres.${habit.key}`)}
                  </MenuItem>
                ))}
              </TextField>
              <TextField type="date" size="small" label={t("salud.diasSin.desdeCuando")} value={startedOn} onChange={(event) => setStartedOn(event.target.value)} slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: today } }} />
              {chosen.money && (
                <TextField
                  size="small"
                  label={t("salud.diasSin.gasto")}
                  value={cost}
                  onChange={(event) => setCost(event.target.value)}
                  error={costCents !== undefined && !valid}
                  slotProps={{ htmlInput: { inputMode: "decimal", maxLength: 6 } }}
                  sx={{ width: { sm: 230 } }}
                />
              )}
              <Button type="submit" variant="contained" color="secondary" disabled={!valid}>
                {t("salud.diasSin.empezar")}
              </Button>
            </Box>
          )}
          <Typography role="status" variant="body2" color="error" sx={{ mt: 1, minHeight: "1.5em" }}>
            {failed ? t("salud.diasSin.error") : ""}
          </Typography>
          <Typography variant="caption" color="text.secondary" component="p">
            {t("salud.diasSin.nota")}
          </Typography>
        </>
      )}
    </LandingSection>
  );
}
