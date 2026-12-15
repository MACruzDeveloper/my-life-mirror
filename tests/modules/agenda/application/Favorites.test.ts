import { describe, expect, it } from "vitest";
import { createAddFavorite, createDeleteFavorite, createListFavorites, createSetLastMet } from "@modules/agenda/application/Favorites";
import { MAX_FAVORITES_PER_USER, MAX_FAVORITE_NAME_LENGTH } from "@modules/agenda/domain/Favorite";
import { InMemoryFavoriteRepository } from "@modules/agenda/infrastructure/InMemoryFavoriteRepository";
import { InMemoryCategoryRepository } from "@modules/categories/infrastructure/InMemoryCategoryRepository";
import { InMemoryCategoryCatalogRepository } from "@modules/categories/infrastructure/InMemoryCategoryCatalogRepository";
import { createListCategories } from "@modules/categories/application/ListCategories";

function setup() {
  const favoriteRepository = new InMemoryFavoriteRepository();
  const clock = { now: () => new Date("2026-12-13T10:00:00Z") };
  const categoryRepository = new InMemoryCategoryRepository();
  const catalog = new InMemoryCategoryCatalogRepository();
  const addFavorite = createAddFavorite({ favoriteRepository, categoryRepository, catalog, clock });
  return {
    favoriteRepository,
    /** Activa (o desactiva) Espiritualidad, que es sensible: en la app, activarla pide el consentimiento (RF-04). */
    async setSpirituality(userId: string, status: "active" | "inactive") {
      await createListCategories(categoryRepository, catalog)(userId);
      const entry = (await catalog.findAll()).find((category) => category.key === "espiritualidad")!;
      const own = (await categoryRepository.findByUserId(userId)).find((category) => category.catalogId === entry.id)!;
      await categoryRepository.save({ ...own, status });
    },
    add: (input: Omit<Parameters<typeof addFavorite>[0], "categoryKey"> & { categoryKey?: string }) => addFavorite({ categoryKey: "vidaSocial", ...input }),
    list: createListFavorites(favoriteRepository),
    setLastMet: createSetLastMet({ favoriteRepository, categoryRepository, catalog, clock }),
    remove: createDeleteFavorite(favoriteRepository),
  };
}

describe("favoritos de las páginas de categoría (RF-49)", () => {
  it("guarda personas, sitios y planes; la frecuencia, solo en las personas; cada uno ve los suyos", async () => {
    const { add, list } = setup();
    await add({ userId: "ana", kind: "person", name: "  Marta ", everyDays: 30 });
    await add({ userId: "ana", kind: "place", name: "El café de la plaza", everyDays: 30 });
    await add({ userId: "luis", kind: "plan", name: "Cena de los jueves" });

    const listed = await list("ana");

    expect(listed.ok && listed.value).toEqual([
      { id: expect.any(String), kind: "person", categoryKey: "vidaSocial", name: "Marta", everyDays: 30, addedOn: "2026-12-13" },
      { id: expect.any(String), kind: "place", categoryKey: "vidaSocial", name: "El café de la plaza", addedOn: "2026-12-13" },
    ]);
  });

  it("rechaza un tipo o una frecuencia fuera de la lista y un nombre vacío o largo, y tiene un tope por persona", async () => {
    const { add, favoriteRepository } = setup();

    for (const input of [{ kind: "pet", name: "Toby" }, { kind: "person", name: "Marta", everyDays: 5 }, { kind: "practice", name: "Yoga" }, { kind: "person", name: "Marta", categoryKey: "deporte" }, { kind: "place", name: "El café", categoryKey: "no-existe" }, { kind: "plan", name: "  " }, { kind: "plan", name: "x".repeat(MAX_FAVORITE_NAME_LENGTH + 1) }]) {
      expect((await add({ userId: "ana", ...input })).ok, JSON.stringify(input)).toBe(false);
    }
    for (let index = 0; index < MAX_FAVORITES_PER_USER; index++) await favoriteRepository.save({ id: `f${index}`, userId: "ana", kind: "plan", categoryKey: "vidaSocial", name: "Plan", createdAt: new Date() });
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

  it("en una categoría sensible (Espiritualidad) solo se guarda con ella activa, que es lo que pide el consentimiento; borrar se puede siempre", async () => {
    const { add, setLastMet, remove, setSpirituality } = setup();
    const practice = { userId: "ana", categoryKey: "espiritualidad", kind: "practice", name: "Meditación", everyDays: 3 };

    await setSpirituality("ana", "inactive");
    for (const input of [practice, { ...practice, kind: "place", name: "El mirador" }]) {
      const refused = await add(input);
      expect(!refused.ok && refused.error.code).toBe("CONSENT_REQUIRED");
    }

    await setSpirituality("ana", "active");
    const added = await add(practice);
    expect(added.ok && added.value).toMatchObject({ kind: "practice", categoryKey: "espiritualidad", everyDays: 3 });
    const id = added.ok ? added.value.id : "";
    expect((await setLastMet({ userId: "ana", favoriteId: id, lastMetOn: "2026-12-13" })).ok).toBe(true);
    // Las frecuencias de ver a gente no son las de una práctica.
    expect((await add({ ...practice, everyDays: 180 })).ok).toBe(false);

    await setSpirituality("ana", "inactive");
    const refused = await setLastMet({ userId: "ana", favoriteId: id, lastMetOn: "2026-12-12" });
    expect(!refused.ok && refused.error.code).toBe("CONSENT_REQUIRED");
    expect((await remove({ userId: "ana", favoriteId: id })).ok).toBe(true);
  });
});
