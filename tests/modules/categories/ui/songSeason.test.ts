import { describe, expect, it } from "vitest";
import { isInSeason } from "@modules/categories/ui/songSeason";

describe("canción de temporada (RF-49, Familia)", () => {
  // Del 1 de diciembre al 6 de enero: cruza el cambio de año.
  const christmas = { from: { month: 12, day: 1 }, to: { month: 1, day: 6 } };

  it("dentro de la temporada, los dos extremos incluidos, aunque cruce el año", () => {
    for (const day of [new Date(2026, 11, 1), new Date(2026, 11, 25), new Date(2027, 0, 1), new Date(2027, 0, 6, 23, 59)]) expect(isInSeason(day, christmas), day.toDateString()).toBe(true);
  });

  it("fuera de la temporada, el resto del año", () => {
    for (const day of [new Date(2026, 10, 30), new Date(2027, 0, 7), new Date(2027, 6, 15)]) expect(isInSeason(day, christmas), day.toDateString()).toBe(false);
  });
});
