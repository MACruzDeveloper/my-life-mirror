import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { FINANCE_PERIODS, type FinanceKind, type FinancePeriod, MAX_FINANCE_NAME_LENGTH } from "@modules/finances/domain/FinanceEntry";
import { type FinanceEntryDto, type FinanceEntryInput, useFinanceActions } from "./financeQueries";
import { centsToInput, parseAmountToCents } from "./money";

/** Lo que se escribe en una cantidad, de sobra para un número con separadores. */
const AMOUNT_INPUT_LENGTH = 20;

/**
 * El formulario de una pestaña de Tu dinero: añade una fila o, con `editing`,
 * cambia esa. Cada tipo pide solo lo suyo: el periodo en ingresos y gastos, la
 * cuota en las deudas y lo ahorrado y la fecha en los objetivos.
 */
export function EntryForm({ kind, editing, onDone }: { kind: FinanceKind; editing?: FinanceEntryDto; onDone: () => void }) {
  const { t, i18n } = useTranslation();
  const { addEntry, updateEntry } = useFinanceActions();
  const asInput = (cents?: number) => (cents === undefined ? "" : centsToInput(cents, i18n.language));
  const [name, setName] = useState(editing?.name ?? "");
  const [amount, setAmount] = useState(asInput(editing?.amountCents));
  const [period, setPeriod] = useState<FinancePeriod>(editing?.period ?? "monthly");
  const [extra, setExtra] = useState(asInput(editing?.monthlyPaymentCents ?? editing?.savedCents));
  const [dueOn, setDueOn] = useState(editing?.dueOn ?? "");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<"cantidad" | "guardar" | undefined>();
  const hasPeriod = kind === "income" || kind === "expense";
  const extraLabel = kind === "debt" ? t("finanzas.campos.cuota") : kind === "goal" ? t("finanzas.campos.ahorrado") : undefined;

  async function handleSubmit(submitEvent: React.FormEvent) {
    submitEvent.preventDefault();
    const amountCents = parseAmountToCents(amount);
    const extraCents = extra.trim() ? parseAmountToCents(extra) : undefined;
    if (!name.trim() || amountCents === undefined || (extra.trim() && extraCents === undefined)) {
      setError("cantidad");
      return;
    }
    const input: FinanceEntryInput = {
      kind,
      name: name.trim(),
      amountCents,
      ...(hasPeriod ? { period } : {}),
      ...(kind === "debt" && extraCents !== undefined ? { monthlyPaymentCents: extraCents } : {}),
      ...(kind === "goal" && extraCents !== undefined ? { savedCents: extraCents } : {}),
      ...(kind === "goal" && dueOn ? { dueOn } : {}),
    };
    setSending(true);
    const saved = editing ? await updateEntry(editing.id, input) : await addEntry(input);
    setSending(false);
    setError(saved ? undefined : "guardar");
    if (!saved) return;
    if (editing) {
      onDone();
      return;
    }
    setName("");
    setAmount("");
    setExtra("");
    setDueOn("");
  }

  return (
    <Box component="form" onSubmit={handleSubmit} aria-label={t(editing ? "finanzas.editarTitulo" : `finanzas.anadirTitulo.${kind}`)} sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
      <Typography variant="subtitle2" component="h3">
        {t(editing ? "finanzas.editarTitulo" : `finanzas.anadirTitulo.${kind}`)}
      </Typography>
      <TextField
        label={t("finanzas.campos.nombre")}
        placeholder={t(`finanzas.ejemplos.${kind}`)}
        value={name}
        onChange={(changeEvent) => setName(changeEvent.target.value)}
        size="small"
        required
        slotProps={{ htmlInput: { maxLength: MAX_FINANCE_NAME_LENGTH } }}
      />
      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 1.5 }}>
        <TextField
          label={t(`finanzas.campos.cantidad.${kind}`)}
          value={amount}
          onChange={(changeEvent) => setAmount(changeEvent.target.value)}
          size="small"
          required
          fullWidth
          slotProps={{ htmlInput: { inputMode: "decimal", maxLength: AMOUNT_INPUT_LENGTH }, input: { endAdornment: "€" } }}
        />
        {hasPeriod && (
          <TextField select label={t("finanzas.campos.periodo")} value={period} onChange={(changeEvent) => setPeriod(changeEvent.target.value as FinancePeriod)} size="small" fullWidth>
            {FINANCE_PERIODS.map((option) => (
              <MenuItem key={option} value={option}>
                {t(`finanzas.periodos.${option}`)}
              </MenuItem>
            ))}
          </TextField>
        )}
        {extraLabel && (
          <TextField
            label={extraLabel}
            value={extra}
            onChange={(changeEvent) => setExtra(changeEvent.target.value)}
            size="small"
            fullWidth
            slotProps={{ htmlInput: { inputMode: "decimal", maxLength: AMOUNT_INPUT_LENGTH }, input: { endAdornment: "€" } }}
          />
        )}
      </Box>
      {kind === "goal" && (
        <TextField label={t("finanzas.campos.fecha")} type="date" value={dueOn} onChange={(changeEvent) => setDueOn(changeEvent.target.value)} size="small" slotProps={{ inputLabel: { shrink: true } }} />
      )}
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
        <Button type="submit" variant="contained" color="secondary" disabled={sending}>
          {t(editing ? "finanzas.guardar" : "finanzas.anadir")}
        </Button>
        {editing && (
          <Button type="button" onClick={onDone}>
            {t("finanzas.cancelar")}
          </Button>
        )}
      </Box>
      {error && (
        <Typography variant="body2" color="error" role="alert">
          {t(`finanzas.errores.${error}`)}
        </Typography>
      )}
    </Box>
  );
}
