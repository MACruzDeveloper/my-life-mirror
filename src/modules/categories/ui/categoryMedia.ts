import socialPoster from "../../../assets/categories/vidaSocial-friends.webp";
import socialVideo from "../../../assets/categories/vidaSocial-friends.mp4";
import socialSong from "../../../assets/audio/vidaSocial-ukulele.mp3";
import type { CategoryPageKey } from "./categoryPages";

/** El bloque de vídeo o imagen a todo lo ancho de una página. */
export type CategoryMedia =
  | { kind: "image"; url: string; poster?: undefined }
  /** Corto, sin sonido y en bucle. Sin `poster`, se ve su primer fotograma. */
  | { kind: "video"; url: string; poster?: string };

/**
 * Lo que trae la app; administración puede cambiarlo página a página (ADM-05). La frase
 * del bloque va en `mediaCategoria.frases.<clave>`.
 *
 * Procedencia: "Group of friends talking sitting in a garden" (Mixkit 42722, Mixkit Stock
 * Video Free License), recortado y comprimido. Solo vídeos con esa licencia: los
 * "Restricted" no se pueden usar en un producto comercial.
 */
export const CATEGORY_MEDIA: Partial<Record<CategoryPageKey, CategoryMedia>> = {
  vidaSocial: { kind: "video", url: socialVideo, poster: socialPoster },
};

/**
 * La canción de cada página. Procedencia: "Happy Whistling Ukulele", de FreePD (dominio
 * público, CC0), de la copia de archive.org/details/freepd.
 */
export const CATEGORY_SONGS: Partial<Record<CategoryPageKey, string>> = { vidaSocial: socialSong };
