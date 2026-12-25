import { CHART_FONT_SIZE, NEUTRAL, TEXT_SECONDARY } from "../../theme";
import { FONT } from "../../fonts";
export interface RadarAxis {
  name: string;
  value: number;
}

export interface RadarChartOptionInput {
  /** Un eje por elemento, en este orden (quien llama decide un orden estable). */
  axes: RadarAxis[];
  /** Misma escala para todos los ejes. */
  scale: { min: number; max: number; splitNumber?: number };
  color: string;
  reducedMotion: boolean;
  /** Pantallas estrechas: radar más pequeño para que quepan los nombres largos de los ejes. */
  compact?: boolean;
  /** Texto (HTML) del tooltip; debe escapar cualquier texto no controlado (`escapeHtml`). */
  formatTooltip: (axes: RadarAxis[]) => string;
  /** Una segunda forma para comparar (un valor por eje, en el mismo orden): discontinua y sin relleno. */
  comparison?: number[];
  /** Color de la forma de comparar; por defecto, el gris del texto secundario. */
  comparisonColor?: string;
}

const SECONDARY_INK = TEXT_SECONDARY;
const GRID_LINE = NEUTRAL[200];

/**
 * Opción de ECharts de la plantilla `RadarChart`: un único polígono sobre ejes
 * con la misma escala, relleno suave del color recibido.
 */
export function buildRadarChartOption({ axes, scale, color, reducedMotion, compact = false, formatTooltip, comparison, comparisonColor = SECONDARY_INK }: RadarChartOptionInput) {
  // La de comparar va primero para quedar debajo, discontinua y sin relleno: se distingue también sin ver el color.
  const comparisonData = comparison
    ? [{ value: comparison, symbol: "rect", symbolSize: 5, lineStyle: { type: "dashed", color: comparisonColor, width: 2 }, itemStyle: { color: comparisonColor }, areaStyle: { opacity: 0 } }]
    : [];
  return {
    // ECharts dibuja en un canvas y no hereda la fuente del tema.
    textStyle: { fontFamily: FONT.family },
    animation: !reducedMotion,
    aria: { enabled: false }, // la descripción textual la pone el componente
    tooltip: { trigger: "item", confine: true, formatter: () => formatTooltip(axes) },
    radar: {
      indicator: axes.map((axis) => ({ name: axis.name, min: scale.min, max: scale.max })),
      splitNumber: scale.splitNumber ?? 5,
      radius: compact ? "46%" : "62%",
      center: ["50%", "54%"],
      axisName: { color: SECONDARY_INK, fontSize: compact ? CHART_FONT_SIZE.axisCompact : CHART_FONT_SIZE.axis },
      axisLine: { lineStyle: { color: GRID_LINE } },
      splitLine: { lineStyle: { color: GRID_LINE } },
      splitArea: { show: false },
    },
    series: [
      {
        type: "radar",
        symbol: "circle",
        symbolSize: 6,
        data: [...comparisonData, { value: axes.map((axis) => axis.value) }],
        lineStyle: { color, width: 2 },
        itemStyle: { color },
        areaStyle: { color, opacity: 0.18 },
      },
    ],
  };
}
