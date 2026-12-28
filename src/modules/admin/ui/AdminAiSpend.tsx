import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlineOutlined";
import { useTranslation } from "react-i18next";
import { HttpError } from "@shared/ui/api/getJson";
import { PageLoader } from "@shared/ui/components/PageLoader";
import { ADMIN_AI_SPEND_KEY, useAdminAiSpend } from "./adminQueries";
import { ADMIN_BLOCK_TITLE_SX, ADMIN_PANEL_SX, ADMIN_TABLE_HEAD_SX } from "./adminStyles";

const LABELS = ["writer", "reviewer", "suggester"] as const;

/** "4,83" o "4.83": la coma decimal también vale. */
function parseUsd(text: string): number | undefined {
  const value = Number(text.trim().replace(",", "."));
  return text.trim() !== "" && Number.isFinite(value) && value >= 0 ? value : undefined;
}

/**
 * ADM-07: el gasto de la IA del mes, por función, y el saldo estimado (el último apuntado
 * de la consola de Anthropic menos lo gastado desde entonces). Es una alarma temprana:
 * el saldo real es el de la consola.
 */
export function AdminAiSpend() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const spend = useAdminAiSpend();
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  const usd = (value: number) => new Intl.NumberFormat(i18n.language, { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(value);
  const date = (iso: string) => new Date(iso).toLocaleString(i18n.language, { dateStyle: "medium", timeStyle: "short" });
  const refresh = () => void queryClient.invalidateQueries({ queryKey: ADMIN_AI_SPEND_KEY });
  const labelOf = (label: string) => t(`admin.gastoIa.funciones.${LABELS.find((known) => known === label) ?? "otras"}`);

  if (spend.isPending) return <PageLoader />;
  if (spend.error instanceof HttpError && spend.error.status === 403) return <Alert severity="warning">{t("admin.sinPermiso")}</Alert>;
  if (spend.isError) return <Alert severity="error">{t("admin.gastoIa.errorCarga")}</Alert>;
  const { month, balance, checks } = spend.data;

  async function submit(submitEvent: React.FormEvent) {
    submitEvent.preventDefault();
    const balanceUsd = parseUsd(amount);
    if (balanceUsd === undefined) return setError(t("admin.gastoIa.errorImporte"));
    setSubmitting(true);
    setError(undefined);
    try {
      const response = await fetch("/api/admin/ai-spend", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ balanceUsd }) });
      if (!response.ok) throw new Error("rejected");
      setAmount("");
      refresh();
    } catch {
      setError(t("admin.gastoIa.errorImporte"));
    } finally {
      setSubmitting(false);
    }
  }

  async function remove(id: string) {
    setError(undefined);
    try {
      const response = await fetch(`/api/admin/ai-spend?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!response.ok) throw new Error("rejected");
      refresh();
    } catch {
      setError(t("admin.gastoIa.errorBorrar"));
    }
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <Box component="section" aria-labelledby="gasto-saldo" sx={{ ...ADMIN_PANEL_SX, p: 2, display: "flex", flexDirection: "column", gap: 1.5 }}>
        <Typography id="gasto-saldo" variant="h2" sx={ADMIN_BLOCK_TITLE_SX}>
          {t("admin.gastoIa.saldoTitulo")}
        </Typography>
        {balance ? (
          <>
            <Typography variant="h3" component="p">
              {usd(balance.estimatedUsd)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t("admin.gastoIa.saldoDetalle", { saldo: usd(balance.checkedUsd), fecha: date(balance.checkedAt), gastado: usd(balance.spentSinceUsd) })}
            </Typography>
            {balance.low && <Alert severity="warning">{t("admin.gastoIa.saldoBajo")}</Alert>}
          </>
        ) : (
          <Alert severity="info">{t("admin.gastoIa.sinSaldo")}</Alert>
        )}
        <Box component="form" onSubmit={submit} sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 1, alignItems: { sm: "flex-start" } }}>
          <TextField label={t("admin.gastoIa.saldoCampo")} value={amount} onChange={(changeEvent) => setAmount(changeEvent.target.value)} size="small" slotProps={{ htmlInput: { inputMode: "decimal", maxLength: 12 } }} />
          <Button type="submit" variant="contained" color="secondary" disabled={submitting || amount.trim() === ""}>
            {t("admin.gastoIa.apuntar")}
          </Button>
        </Box>
        {error && <Alert severity="error">{error}</Alert>}
        <Typography variant="body2" color="text.secondary">
          {t("admin.gastoIa.ayuda")}
        </Typography>
      </Box>

      <Box component="section" aria-labelledby="gasto-mes" sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <Typography id="gasto-mes" variant="h2" sx={ADMIN_BLOCK_TITLE_SX}>
          {t("admin.gastoIa.mesTitulo")}
        </Typography>
        <Typography>{t("admin.gastoIa.mesTotal", { total: usd(month.totalUsd), count: month.calls })}</Typography>
        {month.byLabel.length > 0 && (
          <TableContainer sx={ADMIN_PANEL_SX}>
            <Table size="small">
              <TableHead sx={ADMIN_TABLE_HEAD_SX}>
                <TableRow>
                  <TableCell>{t("admin.gastoIa.funcion")}</TableCell>
                  <TableCell align="right">{t("admin.gastoIa.llamadas")}</TableCell>
                  <TableCell align="right">{t("admin.gastoIa.coste")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {month.byLabel.map((entry) => (
                  <TableRow key={entry.label}>
                    <TableCell>{labelOf(entry.label)}</TableCell>
                    <TableCell align="right">{entry.calls}</TableCell>
                    <TableCell align="right">{usd(entry.costUsd)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>

      {checks.length > 0 && (
        <Box component="section" aria-labelledby="gasto-apuntes" sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          <Typography id="gasto-apuntes" variant="h2" sx={ADMIN_BLOCK_TITLE_SX}>
            {t("admin.gastoIa.apuntesTitulo")}
          </Typography>
          <TableContainer sx={ADMIN_PANEL_SX}>
            <Table size="small">
              <TableHead sx={ADMIN_TABLE_HEAD_SX}>
                <TableRow>
                  <TableCell>{t("admin.fecha")}</TableCell>
                  <TableCell align="right">{t("admin.gastoIa.saldo")}</TableCell>
                  <TableCell />
                </TableRow>
              </TableHead>
              <TableBody>
                {checks.map((check) => (
                  <TableRow key={check.id}>
                    <TableCell>{date(check.checkedAt)}</TableCell>
                    <TableCell align="right">{usd(check.balanceUsd)}</TableCell>
                    <TableCell align="right">
                      <IconButton size="small" aria-label={t("admin.gastoIa.borrarApunte", { fecha: date(check.checkedAt) })} onClick={() => void remove(check.id)}>
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}
    </Box>
  );
}
