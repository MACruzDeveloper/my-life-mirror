import type { Locale } from "#shared/domain/locales.js";
import type { LandingIcon } from "./landingIcons.js";

/** Lo que se puede subir para la página de una categoría. */
export const LANDING_FILE_KINDS = ["video", "image", "song"] as const;
export type LandingFileKind = (typeof LANDING_FILE_KINDS)[number];

/** Los tipos de archivo admitidos, con su extensión. Sin SVG: puede llevar código. */
export const LANDING_FILE_TYPES = {
  "video/mp4": { kind: "video", extension: "mp4" },
  "video/webm": { kind: "video", extension: "webm" },
  "image/webp": { kind: "image", extension: "webp" },
  "image/jpeg": { kind: "image", extension: "jpg" },
  "image/png": { kind: "image", extension: "png" },
  "audio/mpeg": { kind: "song", extension: "mp3" },
  "audio/mp4": { kind: "song", extension: "m4a" },
} as const satisfies Record<string, { kind: LandingFileKind; extension: string }>;

/** Como mucho, 20 MB: un vídeo de fondo corto pesa 1 o 2. Lo hace cumplir el almacén. */
export const MAX_LANDING_FILE_BYTES = 20 * 1024 * 1024;
export const MAX_LANDING_PHRASE_LENGTH = 120;

/** ADM-06: lo que da página a una categoría creada desde administración: la imagen de cabecera, en dos tamaños, y el icono. Siempre los tres. */
export interface LandingPage {
  readonly heroPath: string;
  readonly heroMobilePath: string;
  readonly icon: LandingIcon;
}

/**
 * ADM-05: lo que administración cambia en la página de una categoría: el vídeo o
 * la imagen a todo lo ancho, su frase en cada idioma y la canción. Lo que falta,
 * es lo que trae la app. Contenido curado: nunca de un usuario ni de la IA.
 */
export interface LandingContent {
  /** La clave estable de una categoría estándar o, en una creada desde administración, su id del catálogo. */
  readonly categoryKey: string;
  /** Solo en las creadas desde administración: las estándar traen la suya en la app. */
  readonly page?: LandingPage;
  /** La ruta en el almacén: `<categoría>/<uuid>.<extensión>`. La extensión dice si es vídeo o imagen. */
  readonly mediaPath?: string;
  readonly songPath?: string;
  readonly phrases: Partial<Record<Locale, string>>;
}

/** Qué es un archivo, por su ruta; `undefined` si no es una ruta que haya dado la app para esa categoría. */
export function landingFileKind(categoryKey: string, path: string): LandingFileKind | undefined {
  const [folder, file, ...rest] = path.split("/");
  const extension = file?.match(/^[0-9a-f-]{36}\.([a-z0-9]+)$/)?.[1];
  if (folder !== categoryKey || rest.length > 0) return undefined;
  return Object.values(LANDING_FILE_TYPES).find((type) => type.extension === extension)?.kind;
}

/** Las rutas de todos sus archivos. */
export function landingFilesOf({ page, mediaPath, songPath }: LandingContent): string[] {
  return [page?.heroPath, page?.heroMobilePath, mediaPath, songPath].filter((path) => path !== undefined);
}

/** Puerto — ADR-03 apartado 3.3. */
export interface LandingContentRepository {
  findAll(): Promise<LandingContent[]>;
  findByCategory(categoryKey: string): Promise<LandingContent | undefined>;
  /** Guarda la de esa categoría; si ya había una, la sustituye. */
  save(content: LandingContent): Promise<void>;
}

/** Puerto: el almacén de archivos. El navegador sube directamente, con una dirección de un solo uso (una función de Vercel no admite más de 4,5 MB). */
export interface LandingFileStorage {
  createUploadUrl(path: string): Promise<string>;
  publicUrl(path: string): string;
  /** Repetible. */
  delete(path: string): Promise<void>;
}
