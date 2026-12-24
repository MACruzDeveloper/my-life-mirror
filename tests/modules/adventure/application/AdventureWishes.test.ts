import { describe, expect, it } from "vitest";
import { createAddAdventureWish, createListAdventureWishes, createRemoveAdventureWish } from "@modules/adventure/application/AdventureWishes";
import { InMemoryAdventureWishRepository } from "@modules/adventure/infrastructure/InMemoryAdventureWishRepository";

function setup() {
  const adventureWishRepository = new InMemoryAdventureWishRepository();
  let now = new Date("2026-12-17T10:00:00Z");
  const clock = { now: () => (now = new Date(now.getTime() + 1000)) };
  return {
    add: createAddAdventureWish({ adventureWishRepository, clock }),
    list: createListAdventureWishes(adventureWishRepository),
    remove: createRemoveAdventureWish(adventureWishRepository),
  };
}

describe("Quiero probarlo (RF-49, Aventura)", () => {
  it("guarda las actividades del catálogo, sin repetir y en el orden en que se marcaron; cada persona ve solo las suyas", async () => {
    const { add, list } = setup();
    await add({ userId: "ana", activityKey: "rafting" });
    await add({ userId: "ana", activityKey: "hotAirBalloon" });
    await add({ userId: "ana", activityKey: "rafting" });
    await add({ userId: "luis", activityKey: "skydiving" });

    expect(await list("ana")).toEqual({ ok: true, value: ["rafting", "hotAirBalloon"] });
    expect(await list("luis")).toEqual({ ok: true, value: ["skydiving"] });
  });

  it("quitar una la deja fuera, y quitar una que no estaba no falla", async () => {
    const { add, list, remove } = setup();
    await add({ userId: "ana", activityKey: "rafting" });
    expect((await remove({ userId: "ana", activityKey: "rafting" })).ok).toBe(true);
    expect((await remove({ userId: "ana", activityKey: "rafting" })).ok).toBe(true);
    expect(await list("ana")).toEqual({ ok: true, value: [] });
  });

  it("rechaza lo que no está en el catálogo", async () => {
    const { add, remove } = setup();
    expect((await add({ userId: "ana", activityKey: "hunting" })).ok).toBe(false);
    expect((await remove({ userId: "ana", activityKey: "<script>" })).ok).toBe(false);
  });
});
