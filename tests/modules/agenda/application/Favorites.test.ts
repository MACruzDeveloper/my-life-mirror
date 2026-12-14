import { describe, expect, it } from "vitest";
import { createAddFavorite, createDeleteFavorite, createListFavorites, createSetLastMet } from "@modules/agenda/application/Favorites";
import { MAX_FAVORITES_PER_USER, MAX_FAVORITE_NAME_LENGTH } from "@modules/agenda/domain/Favorite";
import { InMemoryFavoriteRepository } from "@modules/agenda/infrastructure/InMemoryFavoriteRepository";

function setup() {
  const favoriteRepository = new InMemoryFavoriteRepository();
  const clock = { now: () => new Date("2026-12-13T10:00:00Z") };
  return {
    favoriteRepository,
    add: createAddFavorite({ favoriteRepository, clock }),
    list: createListFavorites(favoriteRepository),
    setLastMet: createSetLastMet({ favoriteRepository, clock }),
    remove: createDeleteFavorite(favoriteRepository),
  };
}

describe("favoritos de Vida social (RF-49)", () => {
  it("guarda personas, sitios y planes; la frecuencia, solo en las personas; cada uno ve los suyos", async () => {
    const { add, list } = setup();
    await add({ userId: "ana", kind: "person", name: "  Marta ", everyDays: 30 });
    await add({ userId: "ana", kind: "place", name: "El café de la plaza", everyDays: 30 });
    await add({ userId: "luis", kind: "plan", name: "Cena de los jueves" });

    const listed = await list("ana");

    expect(listed.ok && listed.value).toEqual([
      { id: expect.any(String), kind: "person", name: "Marta", everyDays: 30, addedOn: "2026-12-13" },
      { id: expect.any(String), kind: "place", name: "El café de la plaza", addedOn: "2026-12-13" },
    ]);
  });

  it("rechaza un tipo o una frecuencia fuera de la lista y un nombre vacío o largo, y tiene un tope por persona", async () => {
    const { add, favoriteRepository } = setup();

    for (const input of [{ kind: "pet", name: "Toby" }, { kind: "person", name: "Marta", everyDays: 5 }, { kind: "plan", name: "  " }, { kind: "plan", name: "x".repeat(MAX_FAVORITE_NAME_LENGTH + 1) }]) {
      expect((await add({ userId: "ana", ...input })).ok, JSON.stringify(input)).toBe(false);
    }
    for (let index = 0; index < MAX_FAVORITES_PER_USER; index++) await favoriteRepository.save({ id: `f${index}`, userId: "ana", kind: "plan", name: "Plan", createdAt: new Date() });
    expect((await add({ userId: "ana", kind: "plan", name: "Uno más" })).ok).toBe(false);
  });

  it("«Hemos quedado» apunta el día y se puede deshacer; no en el futuro, ni en un sitio, ni en el favorito de otra persona", async () => {
    const { add, setLastMet } = setup();
    const person = await add({ userId: "ana", kind: "person", name: "Marta" });
    const place = await add({ userId: "ana", kind: "place", name: "El café" });
    const id = person.ok ? person.value.id : "";

    const met = await setLastMet({ userId: "ana", favoriteId: id, lastMetOn: "2026-12-13" });
    expect(met.ok && met.value.lastMetOn).toBe("2026-12-13");
    // En otra zona horaria puede ser ya mañana.
    expect((await setLastMet({ userId: "ana", favoriteId: id, lastMetOn: "2026-12-14" })).ok).toBe(true);
    const undone = await setLastMet({ userId: "ana", favoriteId: id, lastMetOn: null });
    expect(undone.ok && undone.value.lastMetOn).toBeUndefined();

    expect((await setLastMet({ userId: "ana", favoriteId: id, lastMetOn: "2026-12-15" })).ok).toBe(false);
    expect((await setLastMet({ userId: "ana", favoriteId: id, lastMetOn: "2026-02-30" })).ok).toBe(false);
    expect((await setLastMet({ userId: "ana", favoriteId: place.ok ? place.value.id : "", lastMetOn: "2026-12-13" })).ok).toBe(false);
    const foreign = await setLastMet({ userId: "luis", favoriteId: id, lastMetOn: "2026-12-13" });
    expect(!foreign.ok && foreign.error.code).toBe("NOT_FOUND");
  });

  it("solo se borran los propios", async () => {
    const { add, remove, list } = setup();
    const added = await add({ userId: "ana", kind: "person", name: "Marta" });
    const id = added.ok ? added.value.id : "";

    expect((await remove({ userId: "luis", favoriteId: id })).ok).toBe(false);
    expect((await remove({ userId: "ana", favoriteId: id })).ok).toBe(true);
    const listed = await list("ana");
    expect(listed.ok && listed.value).toEqual([]);
  });
});
