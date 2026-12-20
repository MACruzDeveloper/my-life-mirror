import { describe, expect, it } from "vitest";
import { HOBBIES } from "@modules/hobbies/domain/Hobby";
import { SPORTS } from "@modules/sport/domain/sportRanking";
import { ADVENTURE_ACTIVITIES } from "@modules/adventure/domain/AdventureActivity";
import es from "@shared/ui/i18n/locales/es.json";
import en from "@shared/ui/i18n/locales/en.json";

type HobbyTexts = Record<string, { nombre: string; descripcion: string; buscar: string }>;

describe("Aficiones (RF-49, Vida social)", () => {
  it("cada afición tiene clave única, sus textos en los dos idiomas, y no repite las de Deporte ni Aventura", () => {
    const keys = HOBBIES.map((hobby) => hobby.key);
    expect(keys.length).toBeGreaterThanOrEqual(20);
    expect(new Set(keys).size).toBe(keys.length);
    const elsewhere = new Set([...SPORTS.map((sport) => sport.key), ...ADVENTURE_ACTIVITIES.map((activity) => activity.key)]);
    for (const hobby of HOBBIES) {
      expect(elsewhere.has(hobby.key), hobby.key).toBe(false);
      for (const locale of [es, en]) {
        const texts = (locale.aficiones.lista as HobbyTexts)[hobby.key];
        expect(texts?.nombre && texts.descripcion && texts.buscar, hobby.key).toBeTruthy();
      }
    }
  });
});
