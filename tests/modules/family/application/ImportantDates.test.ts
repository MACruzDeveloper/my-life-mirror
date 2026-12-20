import { describe, expect, it } from "vitest";
import { createAddImportantDate, createDeleteImportantDate, createListImportantDates } from "@modules/family/application/ImportantDates";
import { InMemoryImportantDateRepository } from "@modules/family/infrastructure/InMemoryImportantDateRepository";
import { MAX_IMPORTANT_DATES } from "@modules/family/domain/ImportantDate";

function setup() {
  const importantDateRepository = new InMemoryImportantDateRepository();
  const clock = { now: () => new Date("2026-12-18T10:00:00Z") };
  return {
    add: createAddImportantDate({ importantDateRepository, clock }),
    list: createListImportantDates(importantDateRepository),
    remove: createDeleteImportantDate(importantDateRepository),
  };
}

describe("Fechas importantes (RF-49, Familia)", () => {
  it("guarda título, tipo, día y mes; cada persona ve y borra solo las suyas", async () => {
    const { add, list, remove } = setup();
    const added = await add({ userId: "ana", title: "  Abuela  ", kind: "birthday", month: 3, day: 12 });
    expect(added.ok && added.value).toMatchObject({ title: "Abuela", kind: "birthday", month: 3, day: 12 });
    await add({ userId: "luis", title: "Toby", kind: "pet", month: 6, day: 1 });

    const anas = await list("ana");
    expect(anas.ok && anas.value.map((date) => date.title)).toEqual(["Abuela"]);
    const id = added.ok ? added.value.id : "";
    expect((await remove({ userId: "luis", dateId: id })).ok).toBe(false);
    expect((await remove({ userId: "ana", dateId: id })).ok).toBe(true);
    expect(await list("ana")).toEqual({ ok: true, value: [] });
  });

  it("rechaza títulos vacíos o largos, tipos desconocidos, días imposibles y más de las que caben", async () => {
    const { add } = setup();
    for (const input of [
      { title: " ", kind: "birthday", month: 1, day: 1 },
      { title: "x".repeat(61), kind: "birthday", month: 1, day: 1 },
      { title: "Papá", kind: "wedding", month: 1, day: 1 },
      { title: "Papá", kind: "birthday", month: 2, day: 30 },
    ] as const) {
      expect((await add({ userId: "ana", ...input, kind: input.kind as never })).ok, JSON.stringify(input)).toBe(false);
    }
    for (let index = 0; index < MAX_IMPORTANT_DATES; index++) await add({ userId: "ana", title: `Fecha ${index}`, kind: "other", month: 1, day: 1 });
    expect((await add({ userId: "ana", title: "Una más", kind: "other", month: 1, day: 1 })).ok).toBe(false);
  });
});
