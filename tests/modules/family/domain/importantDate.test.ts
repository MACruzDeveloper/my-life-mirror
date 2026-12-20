import { describe, expect, it } from "vitest";
import { isValidDayOfYear, nextOccurrence } from "@modules/family/domain/ImportantDate";

describe("Fechas importantes: cuándo toca (RF-49, Familia)", () => {
  it("la próxima vez que llega la fecha, hoy incluido, y los días que faltan", () => {
    expect(nextOccurrence(12, 18, "2026-12-18")).toEqual({ day: "2026-12-18", daysUntil: 0 });
    expect(nextOccurrence(12, 25, "2026-12-18")).toEqual({ day: "2026-12-25", daysUntil: 7 });
    expect(nextOccurrence(1, 5, "2026-12-18")).toEqual({ day: "2027-01-05", daysUntil: 18 });
  });

  it("un 29 de febrero se celebra el 28 en los años que no son bisiestos", () => {
    expect(nextOccurrence(2, 29, "2027-01-01")).toEqual({ day: "2027-02-28", daysUntil: 58 });
    expect(nextOccurrence(2, 29, "2028-02-01")).toEqual({ day: "2028-02-29", daysUntil: 28 });
  });

  it("acepta días que existen en algún año (también el 29 de febrero) y nada más", () => {
    expect(isValidDayOfYear(2, 29)).toBe(true);
    expect(isValidDayOfYear(4, 31)).toBe(false);
    expect(isValidDayOfYear(13, 1)).toBe(false);
    expect(isValidDayOfYear(1, 0)).toBe(false);
    expect(isValidDayOfYear(1.5, 1)).toBe(false);
  });
});
