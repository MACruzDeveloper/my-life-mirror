import { describe, expect, it } from "vitest";
import { IDEA_MOMENTS, plannedIdeasFor } from "@modules/recommendations/domain/plannedIdeas";
import { DIFFICULT_SITUATIONS } from "@modules/recommendations/domain/ideaSituations";
import { normalize, termToPattern } from "@modules/recommendations/domain/ideaSafety";
import { MAX_EVENT_TITLE_LENGTH } from "@modules/agenda/domain/UserEvent";
import { COMPLETE_PAGES } from "@modules/categories/ui/completePages";
import catalog from "@modules/recommendations/domain/catalog/plannedIdeas.json";
import safetyTerms from "@modules/recommendations/domain/catalog/safetyTerms.json";
import es from "@shared/ui/i18n/locales/es.json";
import en from "@shared/ui/i18n/locales/en.json";

describe("ideas para hoy, el fin de semana o las vacaciones (RF-49)", () => {
  it("no propone las que chocan con lo que a la persona se le hace difícil, y siempre queda alguna", () => {
    const all = plannedIdeasFor("vidaSocial", "today", []);
    const filtered = plannedIdeasFor("vidaSocial", "today", ["darElPrimerPaso"]);
    expect(filtered.length).toBeLessThan(all.length);

    for (const category of COMPLETE_PAGES) {
      for (const moment of IDEA_MOMENTS) expect(plannedIdeasFor(category, moment, DIFFICULT_SITUATIONS), `${category}, ${moment}`).not.toEqual([]);
    }
  });

  it("en Pareja, cada situación tiene sus ideas en cada momento, sin las de la otra; sin decirla, salen todas", () => {
    for (const audience of ["single", "partnered"] as const) {
      for (const moment of IDEA_MOMENTS) {
        const keys = plannedIdeasFor("pareja", moment, DIFFICULT_SITUATIONS, audience);
        expect(keys, `${audience}, ${moment}`).not.toEqual([]);
        for (const key of plannedIdeasFor("pareja", moment, [], audience)) expect(catalog.find((idea) => idea.key === key)).toMatchObject({ audience });
      }
    }
    expect(plannedIdeasFor("pareja", "today", [])).toEqual([...plannedIdeasFor("pareja", "today", [], "partnered"), ...plannedIdeasFor("pareja", "today", [], "single")]);
  });

  it("en Familia, con hijos y sin hijos tienen ideas en cada momento, y las de la otra situación no salen", () => {
    for (const audience of ["withKids", "adults"] as const) {
      for (const moment of IDEA_MOMENTS) {
        expect(plannedIdeasFor("familia", moment, DIFFICULT_SITUATIONS, audience), `${audience}, ${moment}`).not.toEqual([]);
        for (const key of plannedIdeasFor("familia", moment, [], audience)) expect(catalog.find((idea) => idea.key === key)?.audience ?? audience).toBe(audience);
      }
    }
  });

  it("cada una tiene título (cabe en el calendario) y texto en los dos idiomas, situaciones que existen y ninguna palabra de consejo profesional", () => {
    const terms = safetyTerms as unknown as Record<"es" | "en", Record<string, string[]>>;
    const patterns = [...Object.values(terms.es).flat(), ...Object.values(terms.en).flat()].map(termToPattern);
    expect(new Set(catalog.map((idea) => idea.key)).size).toBe(catalog.length);
    for (const idea of catalog) {
      expect(DIFFICULT_SITUATIONS).toEqual(expect.arrayContaining(idea.clashesWith));
      for (const resources of [es, en]) {
        const [category, moment, number] = idea.key.split(".");
        const texts = (resources.ideasMomento.ideas as Record<string, Record<string, Record<string, { titulo: string; texto: string }>>>)[category]?.[moment]?.[number];
        expect(texts?.titulo.length, idea.key).toBeGreaterThan(0);
        expect(texts?.titulo.length, idea.key).toBeLessThanOrEqual(MAX_EVENT_TITLE_LENGTH);
        expect(texts?.texto, idea.key).toBeTruthy();
        expect(patterns.find((pattern) => pattern.test(normalize(`${texts?.titulo} ${texts?.texto}`))), idea.key).toBeUndefined();
      }
    }
  });
});
