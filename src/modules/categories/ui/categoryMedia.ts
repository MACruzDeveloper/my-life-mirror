import meditationImage from "../../../assets/categories/meditation-corner.webp";
import meditationMusic from "../../../assets/audio/meditation-kalimba.m4a";
import spiritualitySong from "../../../assets/audio/espiritualidad-space-ambience.m4a";
import spiritualityImage from "../../../assets/categories/espiritualidad-energia.webp";
import socialPoster from "../../../assets/categories/vidaSocial-friends.webp";
import socialVideo from "../../../assets/categories/vidaSocial-friends.mp4";
import socialSong from "../../../assets/audio/vidaSocial-ukulele.mp3";
import type { CategoryPageKey } from "./categoryPages";

/** El bloque de vídeo o imagen a todo lo ancho de una página. */
export type CategoryMedia =
  /** `aiGenerated`: se dice en la página, como en las cabeceras. */
  /** `position`: qué parte se ve cuando no cabe entera (en móvil), como `object-position`. */
  | { kind: "image"; url: string; poster?: undefined; aiGenerated?: boolean; position?: string }
  /** Corto, sin sonido y en bucle. Sin `poster`, se ve su primer fotograma. */
  | { kind: "video"; url: string; poster?: string };

/**
 * Lo que trae la app; administración puede cambiarlo página a página (ADM-05). La frase
 * del bloque va en `mediaCategoria.frases.<clave>`.
 *
 * Procedencia: "Group of friends talking sitting in a garden" (Mixkit 42722, Mixkit Stock
 * Video Free License), recortado y comprimido. Solo vídeos con esa licencia: los
 * "Restricted" no se pueden usar en un producto comercial. La imagen de Espiritualidad la generó
 * el autor con ChatGPT.
 */
export const CATEGORY_MEDIA: Partial<Record<CategoryPageKey, CategoryMedia>> = {
  vidaSocial: { kind: "video", url: socialVideo, poster: socialPoster },
  espiritualidad: { kind: "image", url: spiritualityImage, aiGenerated: true, position: "66% 30%" },
};

/**
 * La canción de cada página. Procedencia: "Happy Whistling Ukulele" (Rafael Krux) y "Space Ambience" (Alexander Nakarada), de FreePD
 * (dominio público, CC0), de la copia de archive.org/details/freepd.
 */
export const CATEGORY_SONGS: Partial<Record<CategoryPageKey, string>> = { vidaSocial: socialSong, espiritualidad: spiritualitySong };

/** La de "Medita ahora": lenta, no la de la página. "Kalimba Relaxation Music" (Kevin MacLeod), también de FreePD (CC0). */
export const MEDITATION_MUSIC = meditationMusic;

/** El fondo de "Medita ahora": un rincón preparado para meditar, sin nadie. Generada con IA por el autor (ChatGPT). */
export const MEDITATION_IMAGE = meditationImage;
