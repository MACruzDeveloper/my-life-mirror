import { describe, expect, it } from "vitest";
import { ADVENTURE_ACTIVITIES, mapsSearchUrl } from "@modules/adventure/domain/AdventureActivity";
import es from "@shared/ui/i18n/locales/es.json";
import en from "@shared/ui/i18n/locales/en.json";

type ActivityTexts = Record<string, { nombre: string; descripcion: string; necesitas: string; buscar: string }>;

describe("Actividades para probar (RF-49, Aventura)", () => {
  it("cada actividad tiene clave única, una edad mínima razonable y sus textos en los dos idiomas; la caza no está", () => {
    const keys = ADVENTURE_ACTIVITIES.map((activity) => activity.key);
    expect(keys.length).toBeGreaterThanOrEqual(30);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).not.toContain("hunting");
    for (const activity of ADVENTURE_ACTIVITIES) {
      expect(activity.minAge >= 0 && activity.minAge <= 18, activity.key).toBe(true);
      for (const locale of [es, en]) {
        const texts = (locale.aventura.actividades as ActivityTexts)[activity.key];
        expect(texts?.nombre && texts.descripcion && texts.necesitas && texts.buscar, activity.key).toBeTruthy();
      }
    }
  });

  it("el enlace busca la actividad en Google Maps, con el texto codificado", () => {
    expect(mapsSearchUrl("vuelo en globo & más")).toBe("https://www.google.com/maps/search/?api=1&query=vuelo%20en%20globo%20%26%20m%C3%A1s");
  });
});
