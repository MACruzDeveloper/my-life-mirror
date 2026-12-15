import { describe, expect, it } from "vitest";
import { exploreTopicsFor } from "@modules/categories/domain/exploreTopics";
import es from "@shared/ui/i18n/locales/es.json";
import en from "@shared/ui/i18n/locales/en.json";

describe("'Para explorar' (RF-49)", () => {
  it("cada tema tiene sus textos en los dos idiomas, y los que se ofrecen como terapia o son intensos llevan siempre su aviso", () => {
    const topics = exploreTopicsFor("espiritualidad");
    expect(topics.length).toBeGreaterThan(0);
    for (const { key, notice } of topics) {
      for (const { explorar } of [es, en]) {
        const texts = (explorar.temas as Record<string, { titulo: string; que: string; como: string }>)[key];
        expect(texts?.titulo && texts.que && texts.como, key).toBeTruthy();
        if (notice) expect(explorar.avisos[notice], key).toBeTruthy();
      }
    }
    const noticeOf = (key: string) => topics.find((topic) => topic.key === key)?.notice;
    expect([noticeOf("reiki"), noticeOf("constellations"), noticeOf("kundalini"), noticeOf("retreats")]).toEqual(["notTherapy", "notTherapy", "goSlow", "goSlow"]);
  });
});
