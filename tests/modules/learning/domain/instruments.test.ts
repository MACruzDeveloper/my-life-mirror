import { describe, expect, it } from "vitest";
import { INSTRUMENTS, instrumentsMatching } from "@modules/learning/domain/instruments";
import { isLearningKind } from "@modules/learning/domain/LearningGoal";
import es from "@shared/ui/i18n/locales/es.json";
import en from "@shared/ui/i18n/locales/en.json";

describe("Aprender a tocar (RF-49, Formación)", () => {
  it("el catálogo está completo: claves únicas, sus textos en los dos idiomas, y se apunta como reto de instrumento", () => {
    expect(isLearningKind("instrument")).toBe(true);
    expect(new Set(INSTRUMENTS.map(({ key }) => key)).size).toBe(INSTRUMENTS.length);
    for (const { key } of INSTRUMENTS) {
      for (const locale of [es, en]) {
        const texts = (locale.instrumentos.lista as Record<string, { nombre: string; texto: string; reto: string; buscar: string }>)[key];
        expect(texts?.nombre && texts.texto && texts.reto && texts.buscar, key).toBeTruthy();
      }
    }
  });

  it("los filtros se suman: fácil para empezar y en casa sin molestar dejan solo lo que cumple los dos", () => {
    expect(instrumentsMatching({})).toEqual(INSTRUMENTS);
    const easy = instrumentsMatching({ easyStart: true });
    expect(easy.length).toBeGreaterThan(0);
    expect(easy.every((instrument) => instrument.start === "easy")).toBe(true);
    const both = instrumentsMatching({ easyStart: true, quietAtHome: true });
    expect(both.every((instrument) => instrument.start === "easy" && instrument.quietAtHome)).toBe(true);
    expect(both.length).toBeLessThan(easy.length);
  });
});
