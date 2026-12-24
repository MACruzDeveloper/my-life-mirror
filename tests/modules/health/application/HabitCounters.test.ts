import { describe, expect, it } from "vitest";
import { createAddCounterSlip, createDeleteHabitCounter, createListHabitCounters, createStartHabitCounter } from "@modules/health/application/HabitCounters";
import { InMemoryHabitCounterRepository } from "@modules/health/infrastructure/InMemoryHabitCounterRepository";
import { InMemoryCategoryRepository } from "@modules/categories/infrastructure/InMemoryCategoryRepository";
import { InMemoryCategoryCatalogRepository } from "@modules/categories/infrastructure/InMemoryCategoryCatalogRepository";
import { createListCategories } from "@modules/categories/application/ListCategories";

function setup() {
  const habitCounterRepository = new InMemoryHabitCounterRepository();
  const categoryRepository = new InMemoryCategoryRepository();
  const catalog = new InMemoryCategoryCatalogRepository();
  const clock = { now: () => new Date("2026-12-20T10:00:00Z") };
  const deps = { habitCounterRepository, categoryRepository, catalog, clock };
  return {
    async activateHealth(userId: string) {
      await createListCategories(categoryRepository, catalog)(userId);
      const entry = (await catalog.findAll()).find((category) => category.key === "salud")!;
      const own = (await categoryRepository.findByUserId(userId)).find((category) => category.catalogId === entry.id)!;
      await categoryRepository.save({ ...own, status: "active" });
    },
    start: createStartHabitCounter(deps),
    slip: createAddCounterSlip(deps),
    remove: createDeleteHabitCounter(habitCounterRepository),
    list: createListHabitCounters(habitCounterRepository),
  };
}

describe("Días sin (RF-49, Salud)", () => {
  it("sin Salud activada (sin consentimiento) no se guarda ningún contador", async () => {
    const { start, list } = setup();
    expect((await start({ userId: "ana", habitKey: "tobacco", startedOn: "2026-12-01" })).ok).toBe(false);
    expect(await list("ana")).toEqual({ ok: true, value: [] });
  });

  it("empieza un contador con su gasto al día; volver a empezarlo lo sustituye; cada persona ve solo lo suyo", async () => {
    const { activateHealth, start, list } = setup();
    await activateHealth("ana");
    await activateHealth("luis");
    expect((await start({ userId: "ana", habitKey: "tobacco", startedOn: "2026-12-01", dailyCostCents: 500 })).ok).toBe(true);
    expect((await start({ userId: "ana", habitKey: "tobacco", startedOn: "2026-12-05" })).ok).toBe(true);
    expect((await start({ userId: "luis", habitKey: "alcohol", startedOn: "2026-12-10" })).ok).toBe(true);
    expect(await list("ana")).toEqual({ ok: true, value: [{ habitKey: "tobacco", startedOn: "2026-12-05", slips: [] }] });
  });

  it("solo hábitos que se quieren cambiar, fechas reales y no futuras (con un día de margen por la zona horaria) y un gasto razonable", async () => {
    const { activateHealth, start } = setup();
    await activateHealth("ana");
    for (const input of [
      { habitKey: "walk", startedOn: "2026-12-01" },
      { habitKey: "nope", startedOn: "2026-12-01" },
      { habitKey: "tobacco", startedOn: "2026-02-30" },
      { habitKey: "tobacco", startedOn: "2026-12-22" },
      { habitKey: "tobacco", startedOn: "1990-01-01" },
      { habitKey: "tobacco", startedOn: "2026-12-01", dailyCostCents: -1 },
      { habitKey: "tobacco", startedOn: "2026-12-01", dailyCostCents: 1.5 },
    ])
      expect((await start({ userId: "ana", ...input })).ok, JSON.stringify(input)).toBe(false);
    expect((await start({ userId: "ana", habitKey: "tobacco", startedOn: "2026-12-21" })).ok).toBe(true);
  });

  it("una recaída se apunta una vez por día, dentro del contador, y sin contador no hay recaída", async () => {
    const { activateHealth, start, slip, list } = setup();
    await activateHealth("ana");
    expect((await slip({ userId: "ana", habitKey: "tobacco", on: "2026-12-10" })).ok).toBe(false);
    await start({ userId: "ana", habitKey: "tobacco", startedOn: "2026-12-01" });
    expect((await slip({ userId: "ana", habitKey: "tobacco", on: "2026-12-15" })).ok).toBe(true);
    expect((await slip({ userId: "ana", habitKey: "tobacco", on: "2026-12-10" })).ok).toBe(true);
    expect((await slip({ userId: "ana", habitKey: "tobacco", on: "2026-12-10" })).ok).toBe(true);
    expect((await slip({ userId: "ana", habitKey: "tobacco", on: "2026-11-30" })).ok).toBe(false);
    expect((await slip({ userId: "ana", habitKey: "tobacco", on: "2026-12-25" })).ok).toBe(false);
    expect(await list("ana")).toEqual({ ok: true, value: [{ habitKey: "tobacco", startedOn: "2026-12-01", slips: ["2026-12-10", "2026-12-15"] }] });
  });

  it("borrar un contador lo quita; borrar uno que no existe avisa", async () => {
    const { activateHealth, start, remove, list } = setup();
    await activateHealth("ana");
    await start({ userId: "ana", habitKey: "tobacco", startedOn: "2026-12-01" });
    expect((await remove({ userId: "ana", habitKey: "tobacco" })).ok).toBe(true);
    expect((await remove({ userId: "ana", habitKey: "tobacco" })).ok).toBe(false);
    expect(await list("ana")).toEqual({ ok: true, value: [] });
  });
});
