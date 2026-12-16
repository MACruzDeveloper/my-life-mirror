import { describe, expect, it } from "vitest";
import { LEARNING_SUGGESTIONS, learningSuggestionsFor } from "@modules/learning/domain/learningSuggestions";
import { isLearningKind } from "@modules/learning/domain/LearningGoal";
import { OCCUPATIONS } from "@modules/accounts/domain/profileInterests";
import es from "@shared/ui/i18n/locales/es.json";
import en from "@shared/ui/i18n/locales/en.json";

describe("Sugerencias de formación (RF-49, Formación)", () => {
  it("el catálogo está completo: profesiones que existen, un tipo de reto válido, sus textos en los dos idiomas, y al menos dos para cada profesión", () => {
    for (const { key, kind, occupations } of LEARNING_SUGGESTIONS) {
      expect(isLearningKind(kind), key).toBe(true);
      for (const occupation of occupations) expect(OCCUPATIONS, key).toContain(occupation);
      for (const locale of [es, en]) {
        const texts = (locale.formacion.sugerencias.temas as Record<string, { titulo: string; texto: string }>)[key];
        expect(texts?.titulo && texts.texto, key).toBeTruthy();
      }
    }
    for (const occupation of OCCUPATIONS.filter((key) => key !== "otra")) {
      expect(learningSuggestionsFor(occupation).forOccupation.length, occupation).toBeGreaterThanOrEqual(2);
    }
  });

  it("con una profesión, primero lo suyo y aparte lo de cualquiera; sin profesión, solo lo de cualquiera", () => {
    const nursing = learningSuggestionsFor("sanidad");
    expect(nursing.forOccupation.every((suggestion) => suggestion.occupations.includes("sanidad"))).toBe(true);
    expect(nursing.forEveryone.length).toBeGreaterThan(0);
    expect(nursing.forEveryone.every((suggestion) => suggestion.occupations.length === 0)).toBe(true);
    expect(learningSuggestionsFor(undefined)).toEqual({ forOccupation: [], forEveryone: nursing.forEveryone });
  });
});
