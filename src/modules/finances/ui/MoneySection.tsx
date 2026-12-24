import { useState } from "react";
import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import { useTranslation } from "react-i18next";
import { FINANCE_KINDS, type FinanceKind } from "@modules/finances/domain/FinanceEntry";
import { type FinanceSummary, financeSummary } from "@modules/finances/domain/financeSummary";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { type FinanceEntryDto, useFinances } from "./financeQueries";
import { formatCents } from "./money";
import { EntryForm } from "./EntryForm";
import { EntryList } from "./EntryList";

/**
 * RF-49 (Finanzas): "Tu dinero". Una tabla sencilla por pestañas (lo que entra,
 * lo que sale, lo que tienes, lo que debes y tus objetivos) y, arriba, el
 * resumen de cada mes. Solo nombres y cantidades que escribe la persona: nunca
 * cuentas bancarias. Privado: no va a la IA ni se comparte.
 */
export function MoneySection() {
  const { t } = useTranslation();
  const finances = useFinances();
  const [kind, setKind] = useState<FinanceKind>("income");
  const [editing, setEditing] = useState<FinanceEntryDto | undefined>();
  const entries: FinanceEntryDto[] = Array.isArray(finances.data) ? finances.data : [];
  const summary = financeSummary(entries);

  function changeTab(next: FinanceKind) {
    setKind(next);
    setEditing(undefined);
  }

  return (
    <LandingSection icon={AccountBalanceWalletOutlinedIcon} title={t("finanzas.titulo")} intro={t("finanzas.intro")}>
      <SummaryTiles summary={summary} loading={finances.isPending} />
      <Box sx={{ border: 1, borderColor: "divider", bgcolor: "background.paper", mt: 2 }}>
        <Tabs value={kind} onChange={(_, next: FinanceKind) => changeTab(next)} variant="scrollable" allowScrollButtonsMobile aria-label={t("finanzas.titulo")} sx={{ borderBottom: 1, borderColor: "divider" }}>
          {FINANCE_KINDS.map((option) => (
            <Tab key={option} value={option} label={t(`finanzas.pestanas.${option}`)} />
          ))}
        </Tabs>
        <Box role="tabpanel" aria-label={t(`finanzas.pestanas.${kind}`)} sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3, p: 2.5 }}>
          {/* Con `key`: al cambiar de pestaña o de fila a editar, el formulario empieza de cero. */}
          <EntryForm key={`${kind}-${editing?.id ?? "new"}`} kind={kind} editing={editing} onDone={() => setEditing(undefined)} />
          {finances.isPending ? (
            <Box aria-hidden sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {[0, 1, 2].map((row) => (
                <Skeleton key={row} variant="rectangular" height={40} />
              ))}
            </Box>
          ) : (
            <EntryList kind={kind} entries={entries.filter((entry) => entry.kind === kind)} monthlyBalanceCents={summary.monthlyBalanceCents} onEdit={setEditing} />
          )}
        </Box>
      </Box>
      <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1.5 }}>
        {t("finanzas.privado")}
      </Typography>
    </LandingSection>
  );
}

function SummaryTiles({ summary, loading }: { summary: FinanceSummary; loading: boolean }) {
  const { t, i18n } = useTranslation();
  const money = (cents: number) => formatCents(cents, i18n.language);
  const tiles = [
    { key: "ingresos", value: money(summary.monthlyIncomeCents) },
    { key: "gastos", value: money(summary.monthlyExpensesCents), detail: t("finanzas.resumen.gastosDetalle") },
    {
      key: "teQueda",
      value: money(summary.monthlyBalanceCents),
      negative: summary.monthlyBalanceCents < 0,
      detail: summary.savingsRate !== undefined && summary.savingsRate > 0 ? t("finanzas.resumen.ahorras", { porcentaje: Math.round(summary.savingsRate * 100) }) : undefined,
    },
    { key: "patrimonio", value: money(summary.netWorthCents), negative: summary.netWorthCents < 0, detail: t("finanzas.resumen.patrimonioDetalle") },
  ];

  return (
    <Box component="dl" aria-label={t("finanzas.resumen.titulo")} sx={{ m: 0, display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" }, gap: 1.5 }}>
      {tiles.map((tile) => (
        <Box key={tile.key} sx={{ p: 2, border: 1, borderColor: "divider", bgcolor: "background.paper", minWidth: 0 }}>
          <Typography component="dt" variant="body2" color="text.secondary">
            {t(`finanzas.resumen.${tile.key}`)}
          </Typography>
          <Typography component="dd" variant="h6" sx={{ m: 0, overflowWrap: "anywhere", color: tile.negative ? "error.main" : "text.primary" }}>
            {loading ? <Skeleton width="70%" /> : tile.value}
          </Typography>
          {tile.detail && (
            <Typography component="dd" variant="caption" color="text.secondary" sx={{ m: 0, display: "block" }}>
              {tile.detail}
            </Typography>
          )}
        </Box>
      ))}
    </Box>
  );
}
