import { describe, expect, it } from "vitest";
import { exploreTopicsFor } from "@modules/categories/domain/exploreTopics";
import es from "@shared/ui/i18n/locales/es.json";
import en from "@shared/ui/i18n/locales/en.json";

describe("'Para explorar' (RF-49)", () => {
  it.each(["espiritualidad", "economia", "formacion"])("en %s, cada tema tiene sus textos en los dos idiomas, la página su introducción, y los avisos existen", (categoryKey) => {
    const topics = exploreTopicsFor(categoryKey);
    expect(topics.length).toBeGreaterThan(0);
    for (const { explorar } of [es, en]) {
      expect((explorar.intros as Record<string, string>)[categoryKey]).toBeTruthy();
      for (const { key, notice } of topics) {
        const texts = (explorar.temas as Record<string, { titulo: string; que: string; como: string }>)[key];
        expect(texts?.titulo && texts.que && texts.como, key).toBeTruthy();
        if (notice) expect(explorar.avisos[notice], key).toBeTruthy();
      }
    }
  });

  it("lo que se ofrece como terapia, lo intenso y lo de alto riesgo llevan siempre su aviso", () => {
    const noticeOf = (categoryKey: string, key: string) => exploreTopicsFor(categoryKey).find((topic) => topic.key === key)?.notice;
    expect([noticeOf("espiritualidad", "reiki"), noticeOf("espiritualidad", "constellations"), noticeOf("espiritualidad", "kundalini"), noticeOf("espiritualidad", "retreats")]).toEqual(["notTherapy", "notTherapy", "goSlow", "goSlow"]);
    expect(noticeOf("economia", "crypto")).toBe("highRisk");
  });
});
