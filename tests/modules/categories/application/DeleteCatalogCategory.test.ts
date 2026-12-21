import { describe, expect, it } from "vitest";
import { createDeleteCatalogCategory } from "@modules/categories/application/DeleteCatalogCategory";
import { createListCatalog } from "@modules/categories/application/ListCatalog";
import { InMemoryCatalogUsageRepository } from "@modules/categories/infrastructure/InMemoryCatalogUsageRepository";
import { InMemoryCategoryCatalogRepository } from "@modules/categories/infrastructure/InMemoryCategoryCatalogRepository";
import { InMemoryLandingContentRepository } from "@modules/categories/infrastructure/InMemoryLandingContentRepository";

const admin = { id: "a", rol: "admin" };
const CREATED = "11111111-1111-4111-8111-111111111111";

async function setup(users = new Map<string, number>()) {
  const catalog = new InMemoryCategoryCatalogRepository();
  await catalog.save({ id: CREATED, translations: { es: { name: "Prueba", description: "d" } }, isSensitiveData: false });
  const landings = new InMemoryLandingContentRepository();
  await landings.save({ categoryKey: CREATED, page: { heroPath: "grande", heroMobilePath: "movil", icon: "star" }, songPath: "cancion", phrases: {} });
  const files: string[] = [];
  const storage = { createUploadUrl: async () => "", publicUrl: () => "", delete: async (path: string) => void files.push(path) };
  const usage = new InMemoryCatalogUsageRepository(users);
  return { catalog, usage, files, remove: createDeleteCatalogCategory({ catalog, usage, landings, storage }), list: createListCatalog(catalog, usage) };
}

describe("eliminar una categoría creada desde administración (ADM-02)", () => {
  it("si nadie la usa, la borra con los archivos de su página", async () => {
    const { remove, usage, files } = await setup();

    expect((await remove(admin, CREATED)).ok).toBe(true);
    expect(usage.deleted).toEqual([CREATED]);
    expect(files).toEqual(["grande", "movil", "cancion"]);
  });

  it("si alguien la usa, no borra nada, y la lista dice cuántas personas son", async () => {
    const { remove, list, usage, files } = await setup(new Map([[CREATED, 2]]));

    const result = await remove(admin, CREATED);
    expect(!result.ok && result.error.code).toBe("CONFLICT");
    expect([...usage.deleted, ...files]).toEqual([]);
    const listed = await list(admin);
    expect(listed.ok && listed.value.find((entry) => entry.id === CREATED)?.users).toBe(2);
  });

  it("nunca borra una estándar ni una que no existe, ni lo permite sin ser administración", async () => {
    const { remove, catalog, usage } = await setup();
    const standard = (await catalog.findAll()).find((entry) => entry.key)!;

    const results = [await remove(admin, standard.id), await remove(admin, "otra"), await remove({ id: "u", rol: "usuario" }, CREATED)];
    expect(results.map((result) => !result.ok && result.error.code)).toEqual(["CONFLICT", "NOT_FOUND", "FORBIDDEN"]);
    expect(usage.deleted).toEqual([]);
  });
});
