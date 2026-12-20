import { describe, expect, it } from "vitest";
import { AI_AREAS, AI_GUIDE_CONTENT, AI_WORK_GROUPS, aiWorkGroupFor } from "@modules/technology/domain/aiGuide";
import { TECHNOLOGY_CONTENT, technologyLink } from "@modules/technology/domain/technologyContent";
import { OCCUPATIONS } from "@modules/accounts/domain/profileInterests";
import { CATEGORY_PAGES } from "@modules/categories/ui/categoryPages";
import es from "@shared/ui/i18n/locales/es.json";
import en from "@shared/ui/i18n/locales/en.json";

/** El texto de una clave con puntos, o `undefined`. */
function text(locale: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], locale);
}

describe("«La IA, para ti» (RF-49, Tecnología)", () => {
  it("una pestaña por cada página de categoría, sin repetir, con sus usos, su prompt y su límite en los dos idiomas", () => {
    expect(AI_AREAS.map((area) => area.category).sort()).toEqual([...CATEGORY_PAGES].sort());
    for (const { category, uses } of AI_AREAS) {
      expect(uses.length, category).toBeGreaterThanOrEqual(3);
      const paths = [...uses.map((use) => `tecnologia.ia.areas.${category}.usos.${use}`), `tecnologia.ia.areas.${category}.prompt`, `tecnologia.ia.areas.${category}.limite`];
      for (const locale of [es, en]) for (const path of paths) expect(text(locale, path), path).toBeTruthy();
    }
  });

  it("cada profesión del perfil, salvo «Otra», está en un solo grupo, con sus usos y su prompt en los dos idiomas", () => {
    const grouped = AI_WORK_GROUPS.flatMap((group) => group.occupations);
    expect(new Set(grouped).size).toBe(grouped.length);
    expect([...grouped].sort()).toEqual(OCCUPATIONS.filter((occupation) => occupation !== "otra").sort());
    for (const { group, uses } of AI_WORK_GROUPS) {
      const paths = [...uses.map((use) => `tecnologia.ia.trabajo.grupos.${group}.usos.${use}`), `tecnologia.ia.trabajo.grupos.${group}.prompt`];
      for (const locale of [es, en]) for (const path of paths) expect(text(locale, path), path).toBeTruthy();
    }
    for (const locale of [es, en]) for (const item of AI_GUIDE_CONTENT.neverShare) expect(text(locale, `tecnologia.nuncaCompartas.items.${item}`), item).toBeTruthy();
  });

  it("la tarjeta de tu trabajo sale del grupo de tu profesión; sin profesión, o con «Otra», no hay", () => {
    expect(aiWorkGroupFor("sanidad")?.group).toBe("health");
    expect(aiWorkGroupFor("cuidados")?.group).toBe("health");
    expect(aiWorkGroupFor("otra")).toBeUndefined();
    expect(aiWorkGroupFor(undefined)).toBeUndefined();
  });

  it("móvil y ordenador, casa conectada y robótica: cada consejo con su texto en los dos idiomas y cada enlace oficial", () => {
    const paths = [
      ...TECHNOLOGY_CONTENT.screens.flatMap(({ key, tips, links }) => [`tecnologia.pantallas.tarjetas.${key}.titulo`, ...tips.map((tip) => `tecnologia.pantallas.tarjetas.${key}.consejos.${tip}`), ...(links ?? []).map((link) => `tecnologia.pantallas.enlaces.${link}`)]),
      ...Object.entries(TECHNOLOGY_CONTENT.smartHome).flatMap(([group, items]) => items.map((item) => `tecnologia.casa.${group}.${item}`)),
      ...Object.entries(TECHNOLOGY_CONTENT.robots).flatMap(([group, items]) => items.map((item) => `tecnologia.robots.${group}.${item}`)),
    ];
    for (const locale of [es, en]) for (const path of paths) expect(text(locale, path), path).toBeTruthy();
    for (const { links } of TECHNOLOGY_CONTENT.screens) for (const link of links ?? []) expect(technologyLink(link)?.url, link).toMatch(/^https:\/\//);
  });
});
