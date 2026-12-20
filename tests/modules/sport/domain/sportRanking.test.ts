import { describe, expect, it } from "vitest";
import { SPORTS, ageOn, rankSports } from "@modules/sport/domain/sportRanking";
import es from "@shared/ui/i18n/locales/es.json";
import en from "@shared/ui/i18n/locales/en.json";

const keys = (list: { key: string }[]) => list.map((sport) => sport.key);

describe("Encuentra tu deporte (RF-49, Deporte)", () => {
  it("cada deporte del catálogo tiene su nombre y cómo empezar en los dos idiomas", () => {
    expect(SPORTS.length).toBeGreaterThanOrEqual(30);
    for (const { key } of SPORTS) {
      for (const locale of [es, en]) {
        const texts = (locale.deporte.deportes as Record<string, { nombre: string; empezar: string }>)[key];
        expect(texts?.nombre && texts.empezar, key).toBeTruthy();
      }
    }
  });

  it("38 años, sin rutina y buscando algo suave: primero lo de bajo impacto y poco esfuerzo, y no se quita ninguno", () => {
    const ranked = rankSports({ profile: { current: "none", daysPerWeek: 2, company: "any", intensity: "gentle" }, age: 38 });
    expect(ranked).toHaveLength(SPORTS.length);
    expect(ranked.slice(0, 6).every((sport) => sport.impact === "low")).toBe(true);
    expect(keys(ranked).slice(0, 10)).toEqual(expect.arrayContaining(["swimming", "pilates", "yoga", "walking"]));
  });

  it("a los 65, natación y senderismo van antes que rugby o el entrenamiento de alta intensidad; en grupo, primero lo de grupo", () => {
    const ranked = keys(rankSports({ age: 65 }));
    expect(ranked.indexOf("swimming")).toBeLessThan(ranked.indexOf("rugby"));
    expect(ranked.indexOf("hiking")).toBeLessThan(ranked.indexOf("hiit"));
    const group = rankSports({ profile: { current: "routine", daysPerWeek: 3, company: "group", intensity: "intense" }, age: 25 });
    expect(group.slice(0, 5).every((sport) => sport.company !== "solo")).toBe(true);
  });

  it("la edad sale de la fecha de nacimiento, contando si ya ha sido el cumpleaños", () => {
    expect(ageOn("1988-06-10", new Date("2026-12-16T10:00:00Z"))).toBe(38);
    expect(ageOn("1988-12-20", new Date("2026-12-16T10:00:00Z"))).toBe(37);
    expect(ageOn(undefined, new Date())).toBeUndefined();
  });
});
