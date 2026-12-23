import { describe, expect, it } from "vitest";
import { type UpdateLandingContentInput, createGetLandingContent, createListLandingContent, createPrepareLandingUpload, createUpdateLandingContent } from "@modules/categories/application/LandingContent";
import { createAddCatalogCategory } from "@modules/categories/application/AddCatalogCategory";
import { createListCatalogLabels } from "@modules/categories/application/ListCatalogLabels";
import { createRetireCatalogCategory } from "@modules/categories/application/RetireCatalogCategory";
import { InMemoryCategoryCatalogRepository } from "@modules/categories/infrastructure/InMemoryCategoryCatalogRepository";
import { InMemoryCategoryRepository } from "@modules/categories/infrastructure/InMemoryCategoryRepository";
import { InMemoryLandingContentRepository } from "@modules/categories/infrastructure/InMemoryLandingContentRepository";

const admin = { id: "a", email: "a@example.com", rol: "admin" as const };
const person = { id: "u", email: "u@example.com", rol: "usuario" as const };

function setup() {
  const repository = new InMemoryLandingContentRepository();
  const catalog = new InMemoryCategoryCatalogRepository();
  const deleted: string[] = [];
  const storage = { createUploadUrl: async (path: string) => `https://files.test/upload/${path}`, publicUrl: (path: string) => `https://files.test/${path}`, delete: async (path: string) => void deleted.push(path) };
  const dependencies = { repository, storage, catalog };
  return {
    deleted,
    get: createGetLandingContent(dependencies),
    list: createListLandingContent(dependencies),
    prepare: createPrepareLandingUpload(dependencies),
    update: createUpdateLandingContent(dependencies),
    labels: createListCatalogLabels(catalog, repository),
    add: createAddCatalogCategory(catalog),
    retire: createRetireCatalogCategory(catalog, new InMemoryCategoryRepository()),
  };
}

async function upload(prepare: ReturnType<typeof setup>["prepare"], contentType: string, categoryKey = "vidaSocial") {
  const result = await prepare(admin, { categoryKey, contentType });
  if (!result.ok) throw result.error;
  return result.value.path;
}

describe("contenido de una página de categoría, desde administración (ADM-05)", () => {
  it("se sube un vídeo, una imagen o una canción, y la página los usa; al cambiarlos o volver a los de la app, se borra el archivo anterior", async () => {
    const { get, prepare, update, deleted } = setup();
    expect(await get("vidaSocial")).toEqual({ ok: true, value: { categoryKey: "vidaSocial", phrases: {} } });

    const video = await upload(prepare, "video/mp4");
    const song = await upload(prepare, "audio/mpeg");
    await update(admin, { categoryKey: "vidaSocial", mediaPath: video, songPath: song, phrases: { es: "  Quedar sienta bien ", en: "" } });
    expect(await get("vidaSocial")).toEqual({ ok: true, value: { categoryKey: "vidaSocial", media: { kind: "video", url: `https://files.test/${video}` }, songUrl: `https://files.test/${song}`, phrases: { es: "Quedar sienta bien" } } });

    const image = await upload(prepare, "image/webp");
    const changed = await update(admin, { categoryKey: "vidaSocial", mediaPath: image });
    expect(changed.ok && changed.value).toMatchObject({ media: { kind: "image" }, songUrl: `https://files.test/${song}`, phrases: { es: "Quedar sienta bien" } });
    await update(admin, { categoryKey: "vidaSocial", mediaPath: null });
    const back = await get("vidaSocial");
    expect(back.ok && back.value).not.toHaveProperty("media");
    expect(deleted).toEqual([video, image]);
  });

  it("solo administración; y rechaza otros tipos de archivo, categorías que no existen, rutas ajenas y frases largas", async () => {
    const { list, prepare, update } = setup();
    for (const denied of [await list(person), await prepare(person, { categoryKey: "vidaSocial", contentType: "video/mp4" }), await update(person, { categoryKey: "vidaSocial", mediaPath: null })]) {
      expect(!denied.ok && denied.error.code).toBe("FORBIDDEN");
    }
    // Un SVG puede llevar código.
    expect((await prepare(admin, { categoryKey: "vidaSocial", contentType: "image/svg+xml" })).ok).toBe(false);
    expect((await prepare(admin, { categoryKey: "../otra", contentType: "video/mp4" })).ok).toBe(false);

    const song = await upload(prepare, "audio/mpeg");
    const sport = await upload(prepare, "video/mp4", "deporte");
    for (const change of [{ mediaPath: "https://example.com/x.mp4" }, { mediaPath: song }, { mediaPath: sport }, { songPath: "vidaSocial/../x.mp3" }, { phrases: { es: "x".repeat(121) } }, { phrases: { fr: "Bonjour" } as Record<string, string> }] satisfies Partial<UpdateLandingContentInput>[]) {
      expect((await update(admin, { categoryKey: "vidaSocial", ...change })).ok, JSON.stringify(change)).toBe(false);
    }
  });
});

describe("la página de una categoría creada desde administración (ADM-06)", () => {
  async function withCreated() {
    const context = setup();
    const created = await context.add(admin, { translations: { es: { name: "Creatividad", description: "Arte." }, en: { name: "Creativity", description: "Art." } }, isSensitiveData: false });
    if (!created.ok) throw created.error;
    const categoryKey = created.value.id;
    const label = async () => (await context.labels()).find((entry) => entry.catalogId === categoryKey);
    return { ...context, categoryKey, label };
  }

  it("tiene página cuando se publican su imagen de cabecera y su icono; se puede cambiar solo el icono, y al quitarla se borran los archivos", async () => {
    const { categoryKey, label, prepare, update, get, deleted } = await withCreated();
    expect(await label()).not.toHaveProperty("page");

    const heroPath = await upload(prepare, "image/webp", categoryKey);
    const heroMobilePath = await upload(prepare, "image/webp", categoryKey);
    await update(admin, { categoryKey, page: { heroPath, heroMobilePath, icon: "palette" } });
    expect(await label()).toMatchObject({ page: { icon: "palette" } });
    const hero = { desktop: `https://files.test/${heroPath}`, mobile: `https://files.test/${heroMobilePath}` };
    expect(await get(categoryKey)).toEqual({ ok: true, value: { categoryKey, page: { hero, icon: "palette" }, phrases: {} } });

    // Otro cambio (la frase) no toca la cabecera; y el icono se cambia sin volver a subir la imagen.
    await update(admin, { categoryKey, phrases: { es: "Crear" } });
    await update(admin, { categoryKey, page: { icon: "music" } });
    expect(await get(categoryKey)).toMatchObject({ value: { page: { hero, icon: "music" }, phrases: { es: "Crear" } } });
    expect(deleted).toEqual([]);

    await update(admin, { categoryKey, page: null });
    expect(await label()).not.toHaveProperty("page");
    expect(deleted).toEqual([heroPath, heroMobilePath]);
  });

  it("rechaza una cabecera incompleta, rutas ajenas o que no son imágenes, iconos fuera de la lista, las estándar y las retiradas", async () => {
    const { categoryKey, prepare, update, retire, label } = await withCreated();
    const image = await upload(prepare, "image/webp", categoryKey);
    const video = await upload(prepare, "video/mp4", categoryKey);
    const sport = await upload(prepare, "image/webp", "deporte");

    for (const page of [{ icon: "palette" }, { icon: "palette", heroPath: image }, { icon: "palette", heroPath: image, heroMobilePath: video }, { icon: "palette", heroPath: image, heroMobilePath: sport }, { icon: "logo", heroPath: image, heroMobilePath: image }]) {
      expect((await update(admin, { categoryKey, page })).ok, JSON.stringify(page)).toBe(false);
    }
    expect((await update(admin, { categoryKey: "deporte", page: { icon: "palette", heroPath: sport, heroMobilePath: sport } })).ok).toBe(false);

    await retire(admin, categoryKey);
    expect((await prepare(admin, { categoryKey, contentType: "image/webp" })).ok).toBe(false);
    expect((await update(admin, { categoryKey, page: { icon: "palette", heroPath: image, heroMobilePath: image } })).ok).toBe(false);
    expect(await label()).not.toHaveProperty("page");
  });
});
