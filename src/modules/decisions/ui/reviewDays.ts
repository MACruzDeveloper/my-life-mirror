import { dayFromToday } from "@shared/domain/localDays";

/** RF-51: cuándo revisar, según la decisión: de «mañana» (un concierto) a «en un año» (un cambio grande). */
export const REVIEW_PRESETS = ["tomorrow", "week", "month", "months3", "months6", "year"] as const;
export type ReviewPreset = (typeof REVIEW_PRESETS)[number];
export const DEFAULT_REVIEW_PRESET: ReviewPreset = "month";

const DAYS: Partial<Record<ReviewPreset, number>> = { tomorrow: 1, week: 7 };
const MONTHS: Partial<Record<ReviewPreset, number>> = { month: 1, months3: 3, months6: 6, year: 12 };

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** El día de la revisión, contado desde hoy en la zona horaria de quien mira. Un 31 + un mes cae en el último día del mes siguiente. */
export function reviewDayFor(preset: ReviewPreset, now: Date = new Date()): string {
  const days = DAYS[preset];
  if (days !== undefined) return dayFromToday(days, now);
  const months = MONTHS[preset] ?? 1;
  const lastDay = new Date(now.getFullYear(), now.getMonth() + months + 1, 0).getDate();
  const date = new Date(now.getFullYear(), now.getMonth() + months, Math.min(now.getDate(), lastDay));
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
