import { describe, expect, it } from "vitest";
import { RELATIONSHIP_CONTENT } from "@modules/relationship/domain/relationshipContent";
import { RELATIONSHIP_STAGES } from "@modules/relationship/domain/RelationshipProfile";
import es from "@shared/ui/i18n/locales/es.json";
import en from "@shared/ui/i18n/locales/en.json";

type Texts = Record<string, Record<string, { titulo: string; texto: string; buscar?: string }>>;

describe("El contenido de Pareja (RF-49)", () => {
  it("cada bloque tiene sus textos en los dos idiomas; las formas de conocer gente con mapa, su búsqueda; las apps, su web con https", () => {
    const { care, stagePlans, therapy, meetPeople, datingApps, safety, singleWell, breakup, intimacy } = RELATIONSHIP_CONTENT;
    const blocks: [string, readonly string[]][] = [
      ["cuidar", care],
      ["terapia", therapy],
      ["seguridad", safety],
      ["bienSinPareja", singleWell],
      ["ruptura", breakup],
      ["intimidad", intimacy],
      ["formas", meetPeople.map((way) => way.key)],
      ["apps", datingApps.map((app) => app.key)],
      ...RELATIONSHIP_STAGES.map((stage): [string, readonly string[]] => [`planes.${stage}`, stagePlans[stage]]),
    ];
    for (const locale of [es, en]) {
      const texts = locale.relacion as unknown as Texts & { planes: Texts };
      for (const [block, keys] of blocks) {
        expect(keys.length, block).toBeGreaterThan(0);
        const section = block.startsWith("planes.") ? texts.planes[block.slice(7)] : texts[block];
        for (const key of keys) expect(section?.[key]?.titulo && section[key].texto, `${block}.${key}`).toBeTruthy();
      }
      for (const way of meetPeople.filter((item) => item.mapsQuery)) expect(texts.formas[way.key].buscar, way.key).toBeTruthy();
    }
    for (const app of datingApps) expect(new URL(app.url).protocol, app.key).toBe("https:");
  });
});
