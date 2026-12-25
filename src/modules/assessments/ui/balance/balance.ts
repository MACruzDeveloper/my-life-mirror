import type { RadarAxis } from "@shared/ui/charts/RadarChart/radarChartOption";
import type { HistorySessionDto, LatestScoreDto } from "../queries";

/** Con menos de tres ejes no hay polígono que leer. */
export const MIN_SCORED_CATEGORIES = 3;

export interface Balance {
  /** Categorías puntuadas, en el orden recibido (el del catálogo): nunca ordenadas por puntuación. */
  axes: RadarAxis[];
  /** Activas pero todavía sin puntuar: fuera del radar. */
  unscoredNames: string[];
  hasEnoughData: boolean;
  /** «Antes y ahora»: la primera nota de cada eje y su fecha, en el orden de los ejes. Sin historial, no hay. */
  start?: { values: number[]; dates: string[] };
  /** Alguna categoría tiene más de una nota: si no, la forma de antes sería la misma que la de ahora. */
  canCompare: boolean;
}

/**
 * RF-15. Qué entra en el radar de equilibrio. El orden de los ejes se mantiene
 * fijo porque en un radar la forma depende del orden: si se ordenara por
 * puntuación, la forma cambiaría sin que cambiaran los datos.
 */
export function buildBalance(latestScores: LatestScoreDto[], sessions?: HistorySessionDto[]): Balance {
  const axes: RadarAxis[] = [];
  const axisCategoryIds: string[] = [];
  const unscoredNames: string[] = [];
  for (const latestScore of latestScores) {
    if (latestScore.score === undefined) unscoredNames.push(latestScore.categoryName);
    else {
      axes.push({ name: latestScore.categoryName, value: latestScore.score });
      axisCategoryIds.push(latestScore.categoryId);
    }
  }
  const balance = { axes, unscoredNames, hasEnoughData: axes.length >= MIN_SCORED_CATEGORIES, canCompare: false };
  if (!sessions) return balance;

  // RF-15, «antes y ahora»: la primera nota de cada categoría. Se compara con ella, y no con una fecha fija,
  // porque toda categoría con nota tiene una primera: la forma de antes nunca tiene huecos (ECharts los dibuja como 0).
  const first = new Map<string, { score: number; recordedAt: string }>();
  const count = new Map<string, number>();
  for (const session of sessions) {
    for (const entry of session.entries) {
      count.set(entry.categoryId, (count.get(entry.categoryId) ?? 0) + 1);
      const known = first.get(entry.categoryId);
      if (!known || session.recordedAt < known.recordedAt) first.set(entry.categoryId, { score: entry.score, recordedAt: session.recordedAt });
    }
  }
  // Una puntuada que aún no sale en el historial (recién guardada): su primera nota es la de ahora.
  const starts = axisCategoryIds.map((id, index) => first.get(id) ?? { score: axes[index].value, recordedAt: latestScores.find((latest) => latest.categoryId === id)?.recordedAt ?? "" });
  return {
    ...balance,
    start: { values: starts.map((start) => start.score), dates: starts.map((start) => start.recordedAt) },
    canCompare: axisCategoryIds.some((id) => (count.get(id) ?? 0) > 1),
  };
}
