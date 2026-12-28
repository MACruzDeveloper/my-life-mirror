import { useEffect, useRef } from "react";
import { echarts } from "./echarts";

type EChartsOption = Parameters<ReturnType<typeof echarts.init>["setOption"]>[0];

/** Margen con el que se empieza a dibujar un gráfico antes de que entre en la pantalla. */
const DRAW_AHEAD = "200px";

/**
 * Ciclo de vida de un gráfico de ECharts, común a todas las plantillas: lo crea
 * una sola vez sobre el contenedor devuelto, se redimensiona con él, aplica
 * `option` cada vez que cambia (el llamador la memoriza) y lo libera al
 * desmontar.
 *
 * No lo crea hasta que el contenedor está cerca de la pantalla: en Inicio hay un gráfico por
 * categoría y dibujarlos todos al cargar ocupaba el procesador en móvil (Lighthouse, 26 dic.).
 * El contenedor ya tiene su alto, así que esperar no mueve nada.
 */
export function useEChart(option: EChartsOption) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<ReturnType<typeof echarts.init> | null>(null);
  // La última opción: la que se aplica al crear el gráfico, aunque haya cambiado mientras esperaba.
  const optionRef = useRef(option);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let resizeObserver: ResizeObserver | undefined;
    function draw(target: HTMLDivElement) {
      const chart = echarts.init(target, undefined, { renderer: "svg" });
      chartRef.current = chart;
      chart.setOption(optionRef.current, { notMerge: true });
      resizeObserver = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => chart.resize());
      resizeObserver?.observe(target);
    }
    const visibility =
      typeof IntersectionObserver === "undefined"
        ? undefined
        : new IntersectionObserver(
            (entries) => {
              if (!entries.some((entry) => entry.isIntersecting)) return;
              visibility?.disconnect();
              draw(container);
            },
            { rootMargin: DRAW_AHEAD },
          );
    if (visibility) visibility.observe(container);
    else draw(container);
    return () => {
      visibility?.disconnect();
      resizeObserver?.disconnect();
      chartRef.current?.dispose();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    optionRef.current = option;
    chartRef.current?.setOption(option, { notMerge: true });
  }, [option]);

  return containerRef;
}
