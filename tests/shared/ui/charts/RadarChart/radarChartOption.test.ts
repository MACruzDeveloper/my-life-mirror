import { describe, expect, it } from "vitest";
import { buildRadarChartOption } from "@shared/ui/charts/RadarChart/radarChartOption";

const axes = [
  { name: "Finanzas", value: 7 },
  { name: "Deporte", value: 3 },
  { name: "Familia", value: 9 },
];
const base = { axes, scale: { min: 0, max: 10, splitNumber: 5 }, color: "#1976d2", reducedMotion: false, formatTooltip: (items: { name: string; value: number }[]) => items.map((i) => `${i.name}=${i.value}`).join(";") };

describe("buildRadarChartOption (plantilla de radar)", () => {
  const option = buildRadarChartOption(base);

  it("un eje por elemento, en el orden recibido, todos con la misma escala", () => {
    const radar = option.radar as { indicator: { name: string; min: number; max: number }[]; splitNumber: number };
    expect(radar.indicator.map((i) => i.name)).toEqual(["Finanzas", "Deporte", "Familia"]);
    expect(radar.indicator.every((i) => i.min === 0 && i.max === 10)).toBe(true);
    expect(radar.splitNumber).toBe(5);
  });

  it("un único polígono con los valores en el mismo orden, relleno suave del color recibido", () => {
    const [series] = option.series as { type: string; data: { value: number[] }[]; areaStyle: { color: string; opacity: number }; lineStyle: { color: string } }[];
    expect(series.type).toBe("radar");
    expect(series.data).toHaveLength(1);
    expect(series.data[0].value).toEqual([7, 3, 9]);
    expect(series.lineStyle.color).toBe("#1976d2");
    expect(series.areaStyle.opacity).toBeLessThanOrEqual(0.25);
  });

  it("el tooltip recibe cada eje con su valor", () => {
    const tooltip = option.tooltip as { formatter: () => string };
    expect(tooltip.formatter()).toBe("Finanzas=7;Deporte=3;Familia=9");
  });

  it("sin animación si el usuario prefiere menos movimiento", () => {
    expect(buildRadarChartOption({ ...base, reducedMotion: true }).animation).toBe(false);
  });


  it("con una comparación, la dibuja detrás: línea discontinua gris, sin relleno; la actual no cambia", () => {
    const compared = buildRadarChartOption({ ...base, comparison: [4, 3, 9] });
    const [series] = compared.series as { data: { value: number[]; lineStyle?: { type: string; color: string }; areaStyle?: { opacity: number } }[] }[];
    expect(series.data).toHaveLength(2);
    const [before, now] = series.data;
    expect(before.value).toEqual([4, 3, 9]);
    expect(before.lineStyle?.type).toBe("dashed");
    expect(before.lineStyle?.color).not.toBe("#1976d2");
    expect(before.areaStyle?.opacity).toBe(0);
    expect(now.value).toEqual([7, 3, 9]);
  });
});
