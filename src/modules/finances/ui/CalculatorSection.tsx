import { useState } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import CalculateOutlinedIcon from "@mui/icons-material/CalculateOutlined";
import { useTranslation } from "react-i18next";
import { cutSavings, futureValue } from "@modules/finances/domain/calculators";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { useFinances } from "./financeQueries";
import { centsToInput, formatCents, parseAmountToCents } from "./money";

const MODES = ["invest", "cut"] as const;
type Mode = (typeof MODES)[number];

/** Rendimientos de referencia (al año): lo que suele dar cada cosa, sin prometer nada. Los textos, en `finanzas.calculadora.referencias`. */
const REFERENCE_RATES = [
  { key: "deposito", rate: 2 },
  { key: "rentaFija", rate: 3 },
  { key: "bolsa", rate: 7 },
] as const;

const MAX_RATE = 30;
const MAX_YEARS = 50;
const YEARS = Array.from({ length: MAX_YEARS }, (_, index) => index + 1);

/** Lo escrito en euros, o cero si está vacío o no se entiende (la cuenta se rehace al escribir). */
const euros = (text: string) => (parseAmountToCents(text) ?? 0) / 100;

function parseRate(text: string): number {
  const rate = Number(text.replace(",", "."));
  return Number.isFinite(rate) ? Math.min(Math.max(rate, 0), MAX_RATE) : 0;
}

/**
 * RF-49 (Finanzas): la calculadora. «Si invierto»: lo inicial y lo de cada mes,
 * con interés compuesto. «Si dejo de pagar»: un gasto de la tabla (o el que se
 * escriba), lo que se ahorra y lo que sería invertido. El rendimiento lo elige
 * la persona, con referencias; es una cuenta, no una previsión ni un consejo.
 */
export function CalculatorSection() {
  const { t, i18n } = useTranslation();
  const [mode, setMode] = useState<Mode>("invest");
  const [initial, setInitial] = useState("1000");
  const [monthly, setMonthly] = useState("");
  const [cut, setCut] = useState("");
  const [years, setYears] = useState(10);
  const [rate, setRate] = useState("7");
  const expenses = (useFinances().data ?? []).filter((entry) => entry.kind === "expense");
  const money = (value: number) => formatCents(Math.round(value * 100), i18n.language);
  const annualRatePct = parseRate(rate);

  const invest = futureValue({ initial: euros(initial), monthly: euros(monthly), years, annualRatePct });
  const saving = cutSavings({ monthly: euros(cut), years, annualRatePct });
  const results =
    mode === "invest"
      ? [
          { key: "pones", value: money(invest.contributed) },
          { key: "podriaSer", value: money(invest.value), strong: true },
          { key: "rendimiento", value: money(invest.value - invest.contributed) },
        ]
      : [
          { key: "alAnio", value: money(saving.perYear) },
          { key: "enAnios", value: money(saving.saved), values: { count: years } },
          { key: "invertido", value: money(saving.invested), strong: true },
        ];

  const amountProps = { size: "small" as const, fullWidth: true, slotProps: { htmlInput: { inputMode: "decimal" as const, maxLength: 20 }, input: { endAdornment: "€" } } };

  return (
    <LandingSection icon={CalculateOutlinedIcon} title={t("finanzas.calculadora.titulo")} intro={t("finanzas.calculadora.intro")}>
      <Box sx={{ border: 1, borderColor: "divider", bgcolor: "background.paper", p: 2.5, display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3 }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          <ToggleButtonGroup exclusive value={mode} onChange={(_, next: Mode | null) => next && setMode(next)} size="small" aria-label={t("finanzas.calculadora.titulo")}>
            {MODES.map((option) => (
              <ToggleButton key={option} value={option} sx={{ flex: 1 }}>
                {t(`finanzas.calculadora.modos.${option}`)}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          {mode === "invest" ? (
            <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 1.5 }}>
              <TextField label={t("finanzas.calculadora.inicial")} value={initial} onChange={(changeEvent) => setInitial(changeEvent.target.value)} {...amountProps} />
              <TextField label={t("finanzas.calculadora.cadaMes")} value={monthly} onChange={(changeEvent) => setMonthly(changeEvent.target.value)} {...amountProps} />
            </Box>
          ) : (
            <>
              {expenses.length > 0 && (
                <TextField
                  select
                  label={t("finanzas.calculadora.deTusGastos")}
                  value=""
                  onChange={(changeEvent) => {
                    const expense = expenses.find((entry) => entry.id === changeEvent.target.value);
                    if (expense) setCut(centsToInput(Math.round(expense.period === "yearly" ? expense.amountCents / 12 : expense.amountCents), i18n.language));
                  }}
                  size="small"
                  fullWidth
                >
                  {expenses.map((expense) => (
                    <MenuItem key={expense.id} value={expense.id}>
                      {expense.name}
                    </MenuItem>
                  ))}
                </TextField>
              )}
              <TextField label={t("finanzas.calculadora.dejoDePagar")} placeholder={t("finanzas.calculadora.dejoDePagarEjemplo")} value={cut} onChange={(changeEvent) => setCut(changeEvent.target.value)} {...amountProps} />
            </>
          )}
          <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 1.5 }}>
            <TextField select label={t("finanzas.calculadora.anios")} value={years} onChange={(changeEvent) => setYears(Number(changeEvent.target.value))} size="small" fullWidth>
              {YEARS.map((option) => (
                <MenuItem key={option} value={option}>
                  {t("finanzas.calculadora.nAnios", { count: option })}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label={t("finanzas.calculadora.rendimiento")}
              value={rate}
              onChange={(changeEvent) => setRate(changeEvent.target.value)}
              size="small"
              fullWidth
              slotProps={{ htmlInput: { inputMode: "decimal", maxLength: 5 }, input: { endAdornment: "%" } }}
            />
          </Box>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {REFERENCE_RATES.map((reference) => (
              <Chip key={reference.key} size="small" variant={annualRatePct === reference.rate ? "filled" : "outlined"} label={t(`finanzas.calculadora.referencias.${reference.key}`, { porcentaje: reference.rate })} onClick={() => setRate(String(reference.rate))} />
            ))}
          </Box>
        </Box>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          <Box component="dl" aria-live="polite" sx={{ m: 0, display: "flex", flexDirection: "column", gap: 1 }}>
            {results.map((result) => (
              <Box key={result.key} sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 1, borderLeft: 3, borderColor: result.strong ? "secondary.main" : "divider", pl: 1.5 }}>
                <Typography component="dt" variant="body2">
                  {t(`finanzas.calculadora.resultados.${result.key}`, result.values ?? {})}
                </Typography>
                <Typography component="dd" variant={result.strong ? "h6" : "body1"} sx={{ m: 0, fontWeight: 600, whiteSpace: "nowrap" }}>
                  {result.value}
                </Typography>
              </Box>
            ))}
          </Box>
          <Typography variant="caption" color="text.secondary" component="p">
            {t("finanzas.calculadora.aviso")}
          </Typography>
        </Box>
      </Box>
    </LandingSection>
  );
}
