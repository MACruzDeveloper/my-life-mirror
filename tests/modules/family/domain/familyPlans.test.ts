import { describe, expect, it } from "vitest";
import { FAMILY_PLANS, familyPlansFor } from "@modules/family/domain/familyPlans";
import { ADVENTURE_ACTIVITIES } from "@modules/adventure/domain/AdventureActivity";
import { HOBBIES } from "@modules/hobbies/domain/Hobby";
import { STANDARD_CATEGORIES } from "@modules/categories/domain/standardCategories";
import es from "@shared/ui/i18n/locales/es.json";
import en from "@shared/ui/i18n/locales/en.json";

describe("Planes en familia (RF-49, Familia)", () => {
  it("los planes compartidos se escriben una vez: en otra categoría que existe, y sin repetir la clave en otro catálogo", () => {
    const categoryKeys = STANDARD_CATEGORIES.map((category) => category.key);
    for (const item of [...ADVENTURE_ACTIVITIES, ...HOBBIES]) for (const category of item.alsoIn ?? []) expect(categoryKeys, item.key).toContain(category);
    const keys = [...ADVENTURE_ACTIVITIES, ...HOBBIES, ...FAMILY_PLANS].map((item) => item.key);
    expect(new Set(keys).size).toBe(keys.length);
    // La sala de escape vive en Aventura y se ve también en Vida social y en Familia.
    expect(ADVENTURE_ACTIVITIES.find((activity) => activity.key === "escapeRoom")?.alsoIn).toEqual(["vidaSocial", "familia"]);
    // Solo los que tienen un sitio que buscar llevan su búsqueda en Maps (una videollamada no).
    for (const { key, search } of FAMILY_PLANS) {
      for (const locale of [es, en]) {
        const texts = (locale.familia.planes.lista as Record<string, { nombre: string; texto: string; buscar?: string }>)[key];
        expect(texts?.nombre && texts.texto, key).toBeTruthy();
        expect(Boolean(texts?.buscar), key).toBe(search === true);
      }
    }
  });

  it("junta los propios y los compartidos; con hijos, primero lo de peques y al final lo de adultos; sin hijos, al revés", () => {
    const all = familyPlansFor(undefined);
    expect(all.some((plan) => plan.source === "adventure" && plan.key === "escapeRoom")).toBe(true);
    expect(all.some((plan) => plan.source === "hobby")).toBe(true);

    const withKids = familyPlansFor("yes");
    expect(withKids[0]?.audience).toBe("kids");
    expect(withKids.at(-1)?.audience).toBe("adults");
    const withoutKids = familyPlansFor("no");
    expect(withoutKids[0]?.audience).toBe("adults");
    expect(withoutKids.at(-1)?.audience).toBe("kids");
    expect(withoutKids).toHaveLength(all.length);
  });
});

describe("Las tarjetas de Familia (RF-49)", () => {
  it("cada tarjeta tiene título y texto en los dos idiomas", async () => {
    const { FAMILY_CONTENT } = await import("@modules/family/domain/familyContent");
    for (const locale of [es, en]) {
      const blocks = [
        [locale.familia.formas, FAMILY_CONTENT.shapes],
        [locale.familia.momentos, FAMILY_CONTENT.seasons],
        [locale.familia.mascotasBloque, FAMILY_CONTENT.pets],
      ] as const;
      for (const [texts, keys] of blocks) for (const key of keys) expect((texts as Record<string, { titulo: string; texto: string }>)[key]?.texto, key).toBeTruthy();
    }
  });
});
