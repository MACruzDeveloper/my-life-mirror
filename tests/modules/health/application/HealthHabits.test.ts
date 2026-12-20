import { describe, expect, it } from "vitest";
import { createGetHealthHabits, createSaveHealthHabits } from "@modules/health/application/HealthHabits";
import { InMemoryHealthHabitsRepository } from "@modules/health/infrastructure/InMemoryHealthHabitsRepository";
import { InMemoryCategoryRepository } from "@modules/categories/infrastructure/InMemoryCategoryRepository";
import { InMemoryCategoryCatalogRepository } from "@modules/categories/infrastructure/InMemoryCategoryCatalogRepository";
import { createListCategories } from "@modules/categories/application/ListCategories";

function setup() {
  const healthHabitsRepository = new InMemoryHealthHabitsRepository();
  const categoryRepository = new InMemoryCategoryRepository();
  const catalog = new InMemoryCategoryCatalogRepository();
  const clock = { now: () => new Date("2026-12-20T10:00:00Z") };
  return {
    /** Activa Salud, que es sensible: en la app, activarla pide el consentimiento (RF-04). */
    async activateHealth(userId: string) {
      await createListCategories(categoryRepository, catalog)(userId);
      const entry = (await catalog.findAll()).find((category) => category.key === "salud")!;
      const own = (await categoryRepository.findByUserId(userId)).find((category) => category.catalogId === entry.id)!;
      await categoryRepository.save({ ...own, status: "active" });
    },
    save: createSaveHealthHabits({ healthHabitsRepository, categoryRepository, catalog, clock }),
    get: createGetHealthHabits(healthHabitsRepository),
  };
}

describe("Tus hábitos (RF-49, Salud)", () => {
  it("sin Salud activada (sin consentimiento) no guarda nada", async () => {
    const { save, get } = setup();
    expect((await save({ userId: "ana", doing: ["walk"], changing: ["tobacco"] })).ok).toBe(false);
    expect(await get("ana")).toEqual({ ok: true, value: null });
  });

  it("guarda lo que ya hace bien y lo que quiere cambiar, en el orden del catálogo y sin repetidos; cada persona ve solo lo suyo", async () => {
    const { activateHealth, save, get } = setup();
    await activateHealth("ana");
    await activateHealth("luis");
    expect((await save({ userId: "ana", doing: ["nature", "walk", "walk"], changing: ["alcohol", "tobacco"] })).ok).toBe(true);
    expect((await save({ userId: "luis", doing: [], changing: [] })).ok).toBe(true);
    expect(await get("ana")).toEqual({ ok: true, value: { doing: ["walk", "nature"], changing: ["tobacco", "alcohol"] } });
    expect(await get("luis")).toEqual({ ok: true, value: { doing: [], changing: [] } });
  });

  it("rechaza hábitos que no existen o que van en la lista equivocada (un buen hábito no es algo que cambiar)", async () => {
    const { activateHealth, save } = setup();
    await activateHealth("ana");
    expect((await save({ userId: "ana", doing: ["unknown"], changing: [] })).ok).toBe(false);
    expect((await save({ userId: "ana", doing: ["tobacco"], changing: [] })).ok).toBe(false);
    expect((await save({ userId: "ana", doing: [], changing: ["walk"] })).ok).toBe(false);
  });
});
