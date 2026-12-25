import { useMemo, useState } from "react";
import Box from "@mui/material/Box";
import ToggleButton from "@mui/material/ToggleButton";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { ChartDataTable } from "@shared/ui/charts/ChartDataTable";
import { escapeHtml } from "@shared/ui/charts/escapeHtml";
import { RadarChart } from "@shared/ui/charts/RadarChart/RadarChart";
import { CHART_ACCENT } from "@shared/ui/theme";
import { BAND_COLORS } from "../scoreBand";
import type { HistorySessionDto, LatestScoreDto } from "../queries";
import { buildBalance } from "./balance";

/**
 * Escala 0-10 en todos los ejes: empieza en 0 (no en 1) para que una
 * puntuación de 1 no quede pegada al centro, invisible.
 */
const SCORE_SCALE = { min: 0, max: 10, splitNumber: 5 };

/**
 * «Al empezar», en el naranja de la app (elegido por el autor, 25 dic.; 5,6:1 sobre blanco) y discontinua:
 * se distingue del azul de «ahora» sin rojo ni verde (RN-04), y también sin ver el color, por el trazo.
 */
const START_COLOR = BAND_COLORS.mediumLow.fg;

/** Muestra de la leyenda: un trozo de línea como el del gráfico. */
function LegendSwatch({ color, dashed }: { color: string; dashed?: boolean }) {
  return <Box component="span" aria-hidden sx={{ display: "inline-block", width: 24, borderTop: `${dashed ? "2px dashed" : "3px solid"} ${color}` }} />;
}

/**
 * "Tu equilibrio" (RF-15): radar con la última puntuación de cada categoría
 * activa y puntuada, en el orden del catálogo, con descripción textual y tabla
 * "Ver datos". Un solo relleno suave, sin marcar "lo peor" (RN-04).
 * «Antes y ahora»: con `sessions` (el historial), un botón añade la primera nota
 * de cada categoría en gris discontinuo; sin «mejor» ni «peor».
 * Ver docs/user-stories/RF-15-radar-equilibrio.md.
 */
export function BalanceCard({ latestScores, sessions }: { latestScores: LatestScoreDto[]; sessions?: HistorySessionDto[] }) {
  const { t, i18n } = useTranslation();
  // `latestScores` llega con el nombre ya en el idioma de la interfaz (lo resuelve la página).
  const balance = useMemo(() => buildBalance(latestScores, sessions), [latestScores, sessions]);
  const [comparing, setComparing] = useState(false);
  const start = comparing && balance.canCompare ? balance.start : undefined;
  const scoreList = balance.axes.map((axis) => `${axis.name} ${axis.value}`).join(", ");
  const startList = start ? balance.axes.map((axis, index) => `${axis.name} ${start.values[index]}`).join(", ") : "";
  const formatDate = (iso: string) => (iso ? new Date(iso).toLocaleDateString(i18n.language, { day: "numeric", month: "short", year: "numeric" }) : "");
  const ariaLabel = [t("equilibrio.resumen", { lista: scoreList }), start ? t("equilibrio.resumenInicio", { lista: startList }) : null].filter(Boolean).join(". ");

  return (
    <Box
      component="section"
      aria-labelledby="balance-title"
      sx={{ p: 2, borderRadius: 0, border: 1, borderColor: "divider", bgcolor: "background.paper", display: "flex", flexDirection: "column", gap: 1 }}
    >
      {/* Textos a la izquierda (la mitad del ancho en escritorio) y el botón de comparar a la derecha. */}
      <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, alignItems: { md: "center" }, justifyContent: "space-between", gap: 1.5 }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, maxWidth: { md: "50%" } }}>
          <Typography id="balance-title" variant="h6" component="h2">
            {t("equilibrio.titulo")}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t("equilibrio.descripcion")}
          </Typography>
          {balance.hasEnoughData && balance.canCompare && (
            <Typography variant="body2" color="text.secondary">
              {t("equilibrio.compararAyuda")}
            </Typography>
          )}
        </Box>
        {balance.hasEnoughData && balance.canCompare && (
          // Se ve pulsado: relleno de acento, desde el tema (MuiToggleButton).
          <ToggleButton value="compare" size="small" selected={comparing} onChange={() => setComparing((current) => !current)} sx={{ gap: 0.75, textTransform: "none", px: 1.5, alignSelf: { xs: "flex-start", md: "center" }, flexShrink: 0 }}>
            <CompareArrowsIcon fontSize="small" />
            {t("equilibrio.comparar")}
          </ToggleButton>
        )}
      </Box>

      {balance.hasEnoughData ? (
        <>
          {/* El radar y, a su derecha y centrada con él, la leyenda (en móvil, debajo). «Al empezar» guarda su
              hueco con `visibility`: al comparar no se mueve nada. */}
          <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, alignItems: "center", justifyContent: "center", gap: { xs: 1, sm: 3 } }}>
            <Box sx={{ width: "100%", maxWidth: 560 }}>
              <RadarChart
                axes={balance.axes}
                comparison={start?.values}
                comparisonColor={START_COLOR}
                scale={SCORE_SCALE}
                ariaLabel={ariaLabel}
                formatTooltip={(axes) =>
                  axes
                    .map((axis, index) => `${escapeHtml(axis.name)}: <strong>${axis.value}</strong>${start ? ` (${t("equilibrio.tooltipInicio")} ${start.values[index]})` : ""}`)
                    .join("<br/>")
                }
              />
            </Box>
            {balance.canCompare && (
              <Box component="ul" aria-label={t("equilibrio.leyendaTitulo")} sx={{ display: "flex", flexDirection: "column", gap: 1, m: 0, p: 0, listStyle: "none", flexShrink: 0 }}>
                <Box component="li" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <LegendSwatch color={CHART_ACCENT} />
                  <Typography variant="body2">{t("equilibrio.ahora")}</Typography>
                </Box>
                <Box component="li" sx={{ display: "flex", alignItems: "center", gap: 1, visibility: start ? "visible" : "hidden" }}>
                  <LegendSwatch color={START_COLOR} dashed />
                  <Typography variant="body2">{t("equilibrio.alEmpezar")}</Typography>
                </Box>
              </Box>
            )}
          </Box>
          <ChartDataTable
            caption={t("equilibrio.tabla")}
            headers={[t("equilibrio.categoria"), t("evolucion.puntuacion"), ...(start ? [t("equilibrio.alEmpezar")] : [])]}
            rows={balance.axes.map((axis, index) => ({
              key: axis.name,
              cells: [axis.name, axis.value, ...(start ? [`${start.values[index]} (${formatDate(start.dates[index])})`] : [])],
            }))}
            showLabel={t("evolucion.verDatos")}
            hideLabel={t("evolucion.ocultarDatos")}
          />
        </>
      ) : (
        <Typography variant="body2" color="text.secondary">
          {t("equilibrio.pocasCategorias")}
        </Typography>
      )}

      {balance.unscoredNames.length > 0 && (
        <Typography variant="caption" color="text.secondary">
          {t("equilibrio.faltan", { lista: balance.unscoredNames.join(", ") })}
        </Typography>
      )}
    </Box>
  );
}
