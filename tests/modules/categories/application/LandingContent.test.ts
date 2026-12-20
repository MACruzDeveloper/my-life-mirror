import { describe, expect, it } from "vitest";
import { type UpdateLandingContentInput, createGetLandingContent, createListLandingContent, createPrepareLandingUpload, createUpdateLandingContent } from "@modules/categories/application/LandingContent";
import { InMemoryLandingContentRepository } from "@modules/categories/infrastructure/InMemoryLandingContentRepository";

const admin = { id: "a", email: "a@example.com", rol: "admin" as const };
const person = { id: "u", email: "u@example.com", rol: "usuario" as const };

function setup() {
  const repository = new InMemoryLandingContentRepository();
  const deleted: string[] = [];
  const storage = { createUploadUrl: async (path: string) => `https://files.test/upload/${path}`, publicUrl: (path: string) => `https://files.test/${path}`, delete: async (path: string) => void deleted.push(path) };
  return { deleted, get: createGetLandingContent({ repository, storage }), list: createListLandingContent({ repository, storage }), prepare: createPrepareLandingUpload(storage), update: createUpdateLandingContent({ repository, storage }) };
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
