import { useState } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import Typography from "@mui/material/Typography";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { useTranslation } from "react-i18next";
import type { FinanceKind } from "@modules/finances/domain/FinanceEntry";
import { monthsToGoal } from "@modules/finances/domain/financeSummary";
import { type FinanceEntryDto, useFinanceActions } from "./financeQueries";
import { formatCents } from "./money";

/** Las filas de una pestaña de Tu dinero, con su total. Los objetivos, con su barra y los meses que faltan. */
export function EntryList({ kind, entries, monthlyBalanceCents, onEdit }: { kind: FinanceKind; entries: FinanceEntryDto[]; monthlyBalanceCents: number; onEdit: (entry: FinanceEntryDto) => void }) {
  const { t, i18n } = useTranslation();
  const { deleteEntry } = useFinanceActions();
  const [failed, setFailed] = useState(false);
  const money = (cents: number) => formatCents(cents, i18n.language);

  if (entries.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t(`finanzas.ninguno.${kind}`)}
      </Typography>
    );
  }

  // Ingresos y gastos se suman pasados a cada mes; lo que se tiene y lo que se debe, tal cual.
  const total = entries.reduce((sum, entry) => sum + (entry.period === "yearly" ? entry.amountCents / 12 : entry.amountCents), 0);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column", gap: 1 }}>
        {entries.map((entry) => (
          <Box component="li" key={entry.id} sx={{ display: "flex", alignItems: "center", gap: 1, borderLeft: 3, borderColor: "secondary.main", pl: 1.5 }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1, flexWrap: "wrap" }}>
                <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
                  {entry.name}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                  {money(entry.amountCents)}
                  {entry.period && ` ${t(`finanzas.porPeriodo.${entry.period}`)}`}
                </Typography>
              </Box>
              {entry.kind === "debt" && entry.monthlyPaymentCents !== undefined && (
                <Typography variant="caption" color="text.secondary" component="p">
                  {t("finanzas.cuotaDe", { cantidad: money(entry.monthlyPaymentCents) })}
                </Typography>
              )}
              {entry.kind === "goal" && <GoalProgress entry={entry} monthlyBalanceCents={monthlyBalanceCents} />}
            </Box>
            <IconButton size="small" aria-label={t("finanzas.editar", { nombre: entry.name })} onClick={() => onEdit(entry)}>
              <EditOutlinedIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" aria-label={t("finanzas.borrar", { nombre: entry.name })} onClick={() => void deleteEntry(entry.id).then((deleted) => setFailed(!deleted))}>
              <DeleteOutlinedIcon fontSize="small" />
            </IconButton>
          </Box>
        ))}
      </Box>
      {kind !== "goal" && (
        <Typography variant="body2" sx={{ display: "flex", justifyContent: "space-between", gap: 1, borderTop: 1, borderColor: "divider", pt: 1, pr: { xs: 9 } }}>
          <span>{t(`finanzas.total.${kind}`)}</span>
          <Box component="span" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>
            {money(Math.round(total))}
          </Box>
        </Typography>
      )}
      {failed && (
        <Typography variant="body2" color="error" role="alert">
          {t("finanzas.errores.guardar")}
        </Typography>
      )}
    </Box>
  );
}

function GoalProgress({ entry, monthlyBalanceCents }: { entry: FinanceEntryDto; monthlyBalanceCents: number }) {
  const { t, i18n } = useTranslation();
  const saved = entry.savedCents ?? 0;
  const percent = entry.amountCents > 0 ? Math.min(100, Math.round((saved / entry.amountCents) * 100)) : 100;
  const months = monthsToGoal(entry, monthlyBalanceCents);
  const dueDate = entry.dueOn ? new Date(`${entry.dueOn}T12:00:00`).toLocaleDateString(i18n.language, { month: "long", year: "numeric" }) : undefined;
  const status = months === 0 ? t("finanzas.objetivo.conseguido") : months === undefined ? t("finanzas.objetivo.sinMargen") : t("finanzas.objetivo.meses", { count: months });

  return (
    <Box sx={{ mt: 0.5 }}>
      <LinearProgress variant="determinate" value={percent} color="secondary" aria-label={t("finanzas.objetivo.progreso", { nombre: entry.name, porcentaje: percent })} sx={{ height: 6 }} />
      <Typography variant="caption" color="text.secondary" component="p">
        {t("finanzas.objetivo.llevas", { ahorrado: formatCents(saved, i18n.language), porcentaje: percent })}
        {dueDate && ` · ${t("finanzas.objetivo.para", { fecha: dueDate })}`}
        {` · ${status}`}
      </Typography>
    </Box>
  );
}
