import { describe, expect, it } from "vitest";
import { createGetRelationshipProfile, createSaveRelationshipProfile } from "@modules/relationship/application/RelationshipProfile";
import { InMemoryRelationshipProfileRepository } from "@modules/relationship/infrastructure/InMemoryRelationshipProfileRepository";
import { InMemoryCategoryRepository } from "@modules/categories/infrastructure/InMemoryCategoryRepository";
import { InMemoryCategoryCatalogRepository } from "@modules/categories/infrastructure/InMemoryCategoryCatalogRepository";
import { createListCategories } from "@modules/categories/application/ListCategories";

function setup() {
  const relationshipProfileRepository = new InMemoryRelationshipProfileRepository();
  const categoryRepository = new InMemoryCategoryRepository();
  const catalog = new InMemoryCategoryCatalogRepository();
  const clock = { now: () => new Date("2026-12-18T10:00:00Z") };
  return {
    /** Activa Pareja, que es sensible: en la app, activarla pide el consentimiento (RF-04). */
    async activatePartner(userId: string) {
      await createListCategories(categoryRepository, catalog)(userId);
      const entry = (await catalog.findAll()).find((category) => category.key === "pareja")!;
      const own = (await categoryRepository.findByUserId(userId)).find((category) => category.catalogId === entry.id)!;
      await categoryRepository.save({ ...own, status: "active" });
    },
    save: createSaveRelationshipProfile({ relationshipProfileRepository, categoryRepository, catalog, clock }),
    get: createGetRelationshipProfile(relationshipProfileRepository),
  };
}

describe("Tu situación (RF-49, Pareja)", () => {
  it("sin Pareja activada (sin consentimiento) no guarda nada", async () => {
    const { save, get } = setup();
    expect((await save({ userId: "ana", status: "single" })).ok).toBe(false);
    expect(await get("ana")).toEqual({ ok: true, value: null });
  });

  it("guarda la situación y, con pareja, el año en que empezasteis; cada persona ve solo la suya", async () => {
    const { activatePartner, save, get } = setup();
    await activatePartner("ana");
    await activatePartner("luis");
    expect((await save({ userId: "ana", status: "partnered", sinceYear: 2010 })).ok).toBe(true);
    expect((await save({ userId: "luis", status: "single" })).ok).toBe(true);

    expect(await get("ana")).toEqual({ ok: true, value: { status: "partnered", sinceYear: 2010 } });
    expect(await get("luis")).toEqual({ ok: true, value: { status: "single" } });
  });

  it("sin pareja no se guarda el año, aunque llegue; cambiar de situación lo borra", async () => {
    const { activatePartner, save, get } = setup();
    await activatePartner("ana");
    await save({ userId: "ana", status: "partnered", sinceYear: 2010 });
    await save({ userId: "ana", status: "single", sinceYear: 2010 });
    expect(await get("ana")).toEqual({ ok: true, value: { status: "single" } });
  });

  it("rechaza situaciones desconocidas y años imposibles (futuros, muy antiguos o con decimales)", async () => {
    const { activatePartner, save } = setup();
    await activatePartner("ana");
    expect((await save({ userId: "ana", status: "married" as never })).ok).toBe(false);
    for (const sinceYear of [2027, 1900, 2010.5]) expect((await save({ userId: "ana", status: "partnered", sinceYear })).ok, String(sinceYear)).toBe(false);
  });
});
