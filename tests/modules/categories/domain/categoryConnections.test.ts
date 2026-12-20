import { describe, expect, it } from "vitest";
import { CATEGORY_CONNECTIONS } from "@modules/categories/domain/categoryConnections";
import { CATEGORY_PAGES } from "@modules/categories/ui/categoryPages";
import es from "@shared/ui/i18n/locales/es.json";
import en from "@shared/ui/i18n/locales/en.json";

describe("Conectado con (RF-49): los enlaces entre páginas", () => {
  it("cada página enlaza con 2 o 3 páginas que existen, sin enlazarse a sí misma ni repetir, y con su motivo en los dos idiomas", () => {
    for (const page of CATEGORY_PAGES) {
      const targets = CATEGORY_CONNECTIONS.filter((connection) => connection.from === page).map((connection) => connection.to);
      expect(targets.length, page).toBeGreaterThanOrEqual(2);
      expect(targets.length, page).toBeLessThanOrEqual(3);
      expect(new Set(targets).size, page).toBe(targets.length);
      expect(targets, page).not.toContain(page);
      for (const target of targets) {
        expect(CATEGORY_PAGES, `${page} → ${target}`).toContain(target);
        for (const locale of [es, en]) expect((locale.conectado.motivos as Record<string, Record<string, string>>)[page]?.[target], `${page} → ${target}`).toBeTruthy();
      }
    }
  });
});
