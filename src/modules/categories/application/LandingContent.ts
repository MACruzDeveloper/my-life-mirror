import { randomUUID } from "node:crypto";
import { type Actor, requireAdmin } from "#shared/domain/Actor.js";
import { type ForbiddenError, ValidationError } from "#shared/domain/DomainError.js";
import { type Locale, isSupportedLocale } from "#shared/domain/locales.js";
import { type Result, err, ok } from "#shared/domain/Result.js";
import type { CategoryCatalogRepository } from "../domain/CategoryCatalogRepository.js";
import { LANDING_FILE_TYPES, type LandingContent, type LandingContentRepository, type LandingFileStorage, type LandingPage, MAX_LANDING_PHRASE_LENGTH, landingFileKind, landingFilesOf } from "../domain/LandingContent.js";
import { type LandingIcon, isLandingIcon } from "../domain/landingIcons.js";
import { STANDARD_CATEGORIES } from "../domain/standardCategories.js";

interface Dependencies {
  repository: LandingContentRepository;
  storage: LandingFileStorage;
  catalog: CategoryCatalogRepository;
}

/** Lo que ve la página: direcciones, no rutas. Lo que falta es lo que trae la app. */
export interface LandingContentView {
  readonly categoryKey: string;
  readonly page?: { readonly hero: { readonly desktop: string; readonly mobile: string }; readonly icon: LandingIcon };
  readonly media?: { readonly kind: "video" | "image"; readonly url: string };
  readonly songUrl?: string;
  readonly phrases: Partial<Record<Locale, string>>;
}

function toView({ categoryKey, page, mediaPath, songPath, phrases }: LandingContent, storage: LandingFileStorage): LandingContentView {
  return {
    categoryKey,
    ...(page ? { page: { hero: { desktop: storage.publicUrl(page.heroPath), mobile: storage.publicUrl(page.heroMobilePath) }, icon: page.icon } } : {}),
    ...(mediaPath ? { media: { kind: landingFileKind(categoryKey, mediaPath) === "video" ? "video" : "image", url: storage.publicUrl(mediaPath) } } : {}),
    ...(songPath ? { songUrl: storage.publicUrl(songPath) } : {}),
    phrases,
  };
}

const isStandard = (key: string) => STANDARD_CATEGORIES.some((category) => category.key === key);

/** Una estándar, por su clave, o una creada desde administración (ADM-06), por su id del catálogo, si no está retirada. */
async function isCategory(key: string, catalog: CategoryCatalogRepository) {
  return isStandard(key) || (await catalog.findAll()).some((entry) => entry.id === key && !entry.key && !entry.retiredAt);
}

/** Caso de uso — RF-49 / ADM-05: lo que administración ha cambiado en la página de una categoría. */
export function createGetLandingContent({ repository, storage }: Omit<Dependencies, "catalog">) {
  return async function getLandingContent(categoryKey: string): Promise<Result<LandingContentView, never>> {
    return ok(toView((await repository.findByCategory(categoryKey)) ?? { categoryKey, phrases: {} }, storage));
  };
}

/** Caso de uso — ADM-05: las páginas con algún cambio. Solo administración. */
export function createListLandingContent({ repository, storage }: Omit<Dependencies, "catalog">) {
  return async function listLandingContent(actor: Actor): Promise<Result<LandingContentView[], ForbiddenError>> {
    const permission = requireAdmin(actor);
    if (!permission.ok) return permission;
    return ok((await repository.findAll()).map((content) => toView(content, storage)));
  };
}

/** Caso de uso — ADM-05: permiso para subir un archivo. Con la ruta que devuelve se guarda después. Solo administración. */
export function createPrepareLandingUpload({ storage, catalog }: Omit<Dependencies, "repository">) {
  return async function prepareLandingUpload(actor: Actor, input: { categoryKey: string; contentType: string }): Promise<Result<{ path: string; uploadUrl: string }, ForbiddenError | ValidationError>> {
    const permission = requireAdmin(actor);
    if (!permission.ok) return permission;
    if (!(await isCategory(input.categoryKey, catalog))) return err(new ValidationError("Unknown category"));
    const type = Object.entries(LANDING_FILE_TYPES).find(([contentType]) => contentType === input.contentType)?.[1];
    if (!type) return err(new ValidationError("Unsupported file type"));

    const path = `${input.categoryKey}/${randomUUID()}.${type.extension}`;
    return ok({ path, uploadUrl: await storage.createUploadUrl(path) });
  };
}

export interface UpdateLandingContentInput {
  categoryKey: string;
  /** ADM-06: publicar la página de una categoría creada, o cambiarla (sin rutas, solo el icono); `null`, quitarla; sin él, no cambia. */
  page?: { heroPath?: string; heroMobilePath?: string; icon: string } | null;
  /** La ruta de un archivo ya subido; `null`, volver al de la app; sin él, no cambia. */
  mediaPath?: string | null;
  songPath?: string | null;
  /** Por idioma; una frase vacía vuelve a la de la app. Sin ellas, no cambian. */
  phrases?: Record<string, string>;
}

/** La página que queda, o `undefined` si le falta algo o algo no vale. */
function nextPage(categoryKey: string, input: NonNullable<UpdateLandingContentInput["page"]>, current: LandingPage | undefined): LandingPage | undefined {
  const { heroPath, heroMobilePath, icon } = { ...current, ...input };
  if (isStandard(categoryKey) || !heroPath || !heroMobilePath || !isLandingIcon(icon)) return undefined;
  if ([heroPath, heroMobilePath].some((path) => landingFileKind(categoryKey, path) !== "image")) return undefined;
  return { heroPath, heroMobilePath, icon };
}

/** Caso de uso — ADM-05 y ADM-06: cambiar la cabecera, el vídeo o la imagen, la canción o la frase de una página. Solo administración. */
export function createUpdateLandingContent({ repository, storage, catalog }: Dependencies) {
  return async function updateLandingContent(actor: Actor, input: UpdateLandingContentInput): Promise<Result<LandingContentView, ForbiddenError | ValidationError>> {
    const permission = requireAdmin(actor);
    if (!permission.ok) return permission;
    const { categoryKey, mediaPath, songPath } = input;
    if (!(await isCategory(categoryKey, catalog))) return err(new ValidationError("Unknown category"));
    const mediaKind = mediaPath ? landingFileKind(categoryKey, mediaPath) : "image";
    if (mediaKind !== "video" && mediaKind !== "image") return err(new ValidationError("Not a video or image of this page"));
    if (songPath && landingFileKind(categoryKey, songPath) !== "song") return err(new ValidationError("Not a song of this page"));

    const phrases: Partial<Record<Locale, string>> = {};
    for (const [locale, text] of Object.entries(input.phrases ?? {})) {
      const phrase = text.trim();
      if (!isSupportedLocale(locale) || phrase.length > MAX_LANDING_PHRASE_LENGTH) return err(new ValidationError(`Phrases: supported languages, up to ${MAX_LANDING_PHRASE_LENGTH} characters`));
      if (phrase) phrases[locale] = phrase;
    }

    const current: LandingContent = (await repository.findByCategory(categoryKey)) ?? { categoryKey, phrases: {} };
    const page = input.page ? nextPage(categoryKey, input.page, current.page) : undefined;
    if (input.page && !page) return err(new ValidationError("Page: a created category, both images and an icon from the list"));
    const updated: LandingContent = {
      categoryKey,
      page: input.page === undefined ? current.page : page,
      mediaPath: mediaPath === undefined ? current.mediaPath : (mediaPath ?? undefined),
      songPath: songPath === undefined ? current.songPath : (songPath ?? undefined),
      phrases: input.phrases ? phrases : current.phrases,
    };
    await repository.save(updated);
    // Después de guardar: si falla, queda un archivo suelto, nunca una página que apunta a uno borrado.
    const inUse = landingFilesOf(updated);
    for (const path of landingFilesOf(current)) if (!inUse.includes(path)) await storage.delete(path);
    return ok(toView(updated, storage));
  };
}
