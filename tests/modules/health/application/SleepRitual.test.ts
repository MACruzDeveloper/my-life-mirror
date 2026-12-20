import { describe, expect, it } from "vitest";
import { createGetSleepRitual, createSaveSleepRitual } from "@modules/health/application/SleepRitual";
import { InMemorySleepRitualRepository } from "@modules/health/infrastructure/InMemorySleepRitualRepository";
import { MAX_RITUAL_STEPS } from "@modules/health/domain/SleepRitual";
import { InMemoryCategoryRepository } from "@modules/categories/infrastructure/InMemoryCategoryRepository";
import { InMemoryCategoryCatalogRepository } from "@modules/categories/infrastructure/InMemoryCategoryCatalogRepository";
import { createListCategories } from "@modules/categories/application/ListCategories";

function setup() {
  const sleepRitualRepository = new InMemorySleepRitualRepository();
  const categoryRepository = new InMemoryCategoryRepository();
  const catalog = new InMemoryCategoryCatalogRepository();
  const clock = { now: () => new Date("2026-12-20T10:00:00Z") };
  return {
    async activateHealth(userId: string) {
      await createListCategories(categoryRepository, catalog)(userId);
      const entry = (await catalog.findAll()).find((category) => category.key === "salud")!;
      const own = (await categoryRepository.findByUserId(userId)).find((category) => category.catalogId === entry.id)!;
      await categoryRepository.save({ ...own, status: "active" });
    },
    save: createSaveSleepRitual({ sleepRitualRepository, categoryRepository, catalog, clock }),
    get: createGetSleepRitual(sleepRitualRepository),
  };
}

describe("Tu ritual para dormir (RF-49, Salud)", () => {
  it("sin Salud activada no guarda nada", async () => {
    const { save, get } = setup();
    expect((await save({ userId: "ana", steps: [{ time: "22:00", label: "Leer" }] })).ok).toBe(false);
    expect(await get("ana")).toEqual({ ok: true, value: null });
  });

  it("ordena los pasos como una noche: de la tarde a la madrugada, aunque pase de las 12", async () => {
    const { activateHealth, save, get } = setup();
    await activateHealth("ana");
    const steps = [
      { time: "00:15", label: "A la cama" },
      { time: "22:00", label: " Leer y apagar el móvil " },
      { time: "23:30", label: "Meditar" },
    ];
    expect((await save({ userId: "ana", steps })).ok).toBe(true);
    expect(await get("ana")).toEqual({
      ok: true,
      value: {
        steps: [
          { time: "22:00", label: "Leer y apagar el móvil" },
          { time: "23:30", label: "Meditar" },
          { time: "00:15", label: "A la cama" },
        ],
      },
    });
  });

  it("rechaza horas imposibles, pasos vacíos o demasiado largos y más pasos de la cuenta", async () => {
    const { activateHealth, save } = setup();
    await activateHealth("ana");
    for (const time of ["25:00", "22:60", "9:00", "22h"]) expect((await save({ userId: "ana", steps: [{ time, label: "Leer" }] })).ok, time).toBe(false);
    expect((await save({ userId: "ana", steps: [{ time: "22:00", label: "  " }] })).ok).toBe(false);
    expect((await save({ userId: "ana", steps: [{ time: "22:00", label: "x".repeat(61) }] })).ok).toBe(false);
    const tooMany = Array.from({ length: MAX_RITUAL_STEPS + 1 }, (_, index) => ({ time: `2${index % 4}:00`, label: "Paso" }));
    expect((await save({ userId: "ana", steps: tooMany })).ok).toBe(false);
  });
});
