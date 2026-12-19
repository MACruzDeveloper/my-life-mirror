import { describe, expect, it } from "vitest";
import { HABIT_AREAS, HABITS } from "@modules/volunteering/domain/Footprint";
import { footprintLink } from "@modules/volunteering/domain/volunteeringContent";
import es from "@shared/ui/i18n/locales/es.json";
import en from "@shared/ui/i18n/locales/en.json";

describe("Hábitos de «Tu huella» (RF-49, Voluntariado)", () => {
  it("cada hábito es de un área que existe, sin claves repetidas, con su texto en los dos idiomas; cada área tiene alguno", () => {
    const keys = HABITS.map((habit) => habit.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const area of HABIT_AREAS)
      expect(
        HABITS.some((habit) => habit.area === area),
        area,
      ).toBe(true);
    for (const { key, area } of HABITS) {
      expect(HABIT_AREAS, key).toContain(area);
      for (const locale of [es, en]) expect((locale.voluntariado.huella.habitos as Record<string, string>)[key], key).toBeTruthy();
    }
    // Los enlaces oficiales que usa la página están en el catálogo.
    for (const key of ["idae", "dgt"] as const) expect(footprintLink(key)?.url, key).toMatch(/^https:\/\//);
  });
});
