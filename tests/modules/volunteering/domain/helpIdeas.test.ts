import { describe, expect, it } from "vitest";
import { HELP_IDEAS, helpIdeasFor } from "@modules/volunteering/domain/helpIdeas";
import { VOLUNTEER_CAUSES } from "@modules/volunteering/domain/VolunteerProfile";
import es from "@shared/ui/i18n/locales/es.json";
import en from "@shared/ui/i18n/locales/en.json";

describe("Ideas para ayudar (RF-49, Voluntariado)", () => {
  it("cada causa tiene alguna idea, hay de sobra para Navidad, y cada una tiene sus textos (y su búsqueda en Maps solo si la lleva)", () => {
    for (const cause of VOLUNTEER_CAUSES)
      expect(
        HELP_IDEAS.some((idea) => idea.causes.includes(cause)),
        cause,
      ).toBe(true);
    expect(HELP_IDEAS.filter((idea) => idea.christmas).length).toBeGreaterThanOrEqual(5);
    const keys = HELP_IDEAS.map((idea) => idea.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const { key, search } of HELP_IDEAS) {
      for (const locale of [es, en]) {
        const texts = (locale.voluntariado.ideas.lista as Record<string, { nombre: string; texto: string; buscar?: string }>)[key];
        expect(texts?.nombre && texts.texto, key).toBeTruthy();
        expect(Boolean(texts?.buscar), key).toBe(search === true);
      }
    }
  });

  it("primero las de las causas que le mueven, sin quitar ninguna; sin causas, el orden del catálogo", () => {
    expect(helpIdeasFor([]).map((idea) => idea.key)).toEqual(HELP_IDEAS.map((idea) => idea.key));
    const ordered = helpIdeasFor(["animals"]);
    expect(ordered).toHaveLength(HELP_IDEAS.length);
    const firstOther = ordered.findIndex((idea) => !idea.causes.includes("animals"));
    expect(firstOther).toBeGreaterThan(0);
    expect(ordered.slice(firstOther).some((idea) => idea.causes.includes("animals"))).toBe(false);
  });
});
