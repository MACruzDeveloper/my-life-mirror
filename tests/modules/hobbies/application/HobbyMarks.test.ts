import { describe, expect, it } from "vitest";
import { createListHobbyMarks, createRemoveHobbyMark, createSetHobbyMark } from "@modules/hobbies/application/HobbyMarks";
import { InMemoryHobbyMarkRepository } from "@modules/hobbies/infrastructure/InMemoryHobbyMarkRepository";

function setup() {
  const hobbyMarkRepository = new InMemoryHobbyMarkRepository();
  let now = new Date("2026-12-18T10:00:00Z");
  const clock = { now: () => (now = new Date(now.getTime() + 1000)) };
  return {
    set: createSetHobbyMark({ hobbyMarkRepository, clock }),
    list: createListHobbyMarks(hobbyMarkRepository),
    remove: createRemoveHobbyMark(hobbyMarkRepository),
  };
}

describe("Tus aficiones (RF-49, Vida social)", () => {
  it("guarda una marca por afición, en el orden en que se marcaron; cambiarla la sustituye; cada persona ve solo las suyas", async () => {
    const { set, list } = setup();
    await set({ userId: "ana", hobbyKey: "reading", mark: "likes" });
    await set({ userId: "ana", hobbyKey: "boardGames", mark: "wantsToTry" });
    await set({ userId: "ana", hobbyKey: "boardGames", mark: "likes" });
    await set({ userId: "luis", hobbyKey: "choir", mark: "wantsToTry" });

    expect(await list("ana")).toEqual({ ok: true, value: [{ hobbyKey: "reading", mark: "likes" }, { hobbyKey: "boardGames", mark: "likes" }] });
    expect(await list("luis")).toEqual({ ok: true, value: [{ hobbyKey: "choir", mark: "wantsToTry" }] });
  });

  it("quitar una la deja fuera, y quitar una que no estaba no falla", async () => {
    const { set, list, remove } = setup();
    await set({ userId: "ana", hobbyKey: "reading", mark: "likes" });
    expect((await remove({ userId: "ana", hobbyKey: "reading" })).ok).toBe(true);
    expect((await remove({ userId: "ana", hobbyKey: "reading" })).ok).toBe(true);
    expect(await list("ana")).toEqual({ ok: true, value: [] });
  });

  it("rechaza aficiones que no están en el catálogo y marcas desconocidas", async () => {
    const { set, remove } = setup();
    expect((await set({ userId: "ana", hobbyKey: "hunting", mark: "likes" })).ok).toBe(false);
    expect((await set({ userId: "ana", hobbyKey: "reading", mark: "hates" as never })).ok).toBe(false);
    expect((await remove({ userId: "ana", hobbyKey: "<script>" })).ok).toBe(false);
  });
});
