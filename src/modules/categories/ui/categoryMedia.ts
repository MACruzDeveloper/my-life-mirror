import meditationImage from "../../../assets/categories/meditation-corner.webp";
import meditationMusic from "../../../assets/audio/meditation-kalimba.m4a";
import spiritualitySong from "../../../assets/audio/espiritualidad-space-ambience.m4a";
import financesImage from "../../../assets/categories/economia-pizarra.webp";
import learningPoster from "../../../assets/categories/formacion-flipchart.webp";
import learningVideo from "../../../assets/categories/formacion-flipchart.mp4";
import socialPoster from "../../../assets/categories/vidaSocial-friends.webp";
import socialVideo from "../../../assets/categories/vidaSocial-friends.mp4";
import socialSong from "../../../assets/audio/vidaSocial-ukulele.mp3";
import sportPoster from "../../../assets/categories/deporte-group.webp";
import sportVideo from "../../../assets/categories/deporte-group.mp4";
import sportSong from "../../../assets/audio/deporte-house-aquabeat.m4a";
import adventurePoster from "../../../assets/categories/aventura-rafting.webp";
import adventureVideo from "../../../assets/categories/aventura-rafting.mp4";
import adventureSong from "../../../assets/audio/aventura-expedition.m4a";
import partnerPoster from "../../../assets/categories/pareja-picnic.webp";
import partnerVideo from "../../../assets/categories/pareja-picnic.mp4";
import partnerSong from "../../../assets/audio/pareja-romantic-inspiration.m4a";
import familySong from "../../../assets/audio/familia-morning-snowflake.m4a";
import familyChristmasSong from "../../../assets/audio/familia-merry-christmas.m4a";
import familyKidsImage from "../../../assets/categories/familia-peques.webp";
import familyPetImage from "../../../assets/categories/familia-mascota.webp";
import familyAdultsImage from "../../../assets/categories/familia-adultos.webp";
import type { ChildrenAnswer, FamilyPet } from "@modules/family/domain/FamilyProfile";
import volunteeringPoster from "../../../assets/categories/voluntariado-river.webp";
import volunteeringVideo from "../../../assets/categories/voluntariado-river.mp4";
import volunteeringSong from "../../../assets/audio/voluntariado-rain.m4a";
import healthSong from "../../../assets/audio/salud-adding-the-sun.m4a";
import workSong from "../../../assets/audio/trabajo-one-step-closer.m4a";
import technologyPoster from "../../../assets/categories/tecnologia-robot-hand.webp";
import technologyVideo from "../../../assets/categories/tecnologia-robot-hand.mp4";
import healthPoster from "../../../assets/categories/salud-forest-breath.webp";
import healthVideo from "../../../assets/categories/salud-forest-breath.mp4";
import spiritualityPoster from "../../../assets/categories/espiritualidad-field.webp";
import spiritualityVideo from "../../../assets/categories/espiritualidad-field.mp4";
import workPoster from "../../../assets/categories/trabajo-assembly.webp";
import workVideo from "../../../assets/categories/trabajo-assembly.mp4";
import breatheImage from "../../../assets/categories/salud-respira-1672.webp";
import breatheImageSmall from "../../../assets/categories/salud-respira-828.webp";
import type { CategoryPageKey } from "./categoryPages";
import { type MonthDay, isInSeason } from "./songSeason";

/** Lo que la imagen de Familia necesita saber de "Tu familia". */
interface FamilyAnswers {
  children?: ChildrenAnswer;
  pets: readonly FamilyPet[];
}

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
 * Video Free License), recortado y comprimido; el de Deporte, una clase de estiramientos en grupo de Pexels
 * (vídeo 6326956, Pexels License: uso comercial sin atribución), comprimido y sin audio; el de Aventura, un grupo haciendo rafting en un río (Pexels 11970398, la misma licencia), a 720p y sin audio: a ese tamaño no se leen las etiquetas de la balsa ni de los chalecos; el de Pareja, un pícnic al atardecer en el campo, en plano general (Mixkit 46805, Mixkit Stock Video Free License), a 720p y sin audio; el de Voluntariado, un grupo limpiando la orilla de un río (Mixkit 33076, la misma licencia), recortado a 14 s y a 720p; el de Tecnología, unos niños probando una mano robótica de cartón (Mixkit 23120, la misma licencia), recortado a 14 s, a 720p y sin audio; el de Salud, una persona respirando hondo en un bosque con sol (Mixkit 46062, la misma licencia), de 8 s, a 720p y sin audio; el de Espiritualidad, unos pies descalzos caminando despacio por un campo dorado al atardecer (Mixkit 47673, la misma licencia), recortado a 14 s y a 720p, sin audio; el de Trabajo, una línea de montaje de motores (Pexels 29351001, Pexels License), de 8 s, a 720p y sin audio; el de Formación, una chica explicando un esquema en un rotafolio a dos compañeros (Pexels 9034414, la misma licencia), de 8 s, a 720p y sin audio. Solo vídeos con esa licencia: los
 * "Restricted" no se pueden usar en un producto comercial. La imagen de Finanzas la generó
 * el autor con ChatGPT (en la de Finanzas se tapó un reflejo con forma de logotipo en el portátil).
 */
export const CATEGORY_MEDIA: Partial<Record<CategoryPageKey, CategoryMedia>> = {
  vidaSocial: { kind: "video", url: socialVideo, poster: socialPoster },
  deporte: { kind: "video", url: sportVideo, poster: sportPoster },
  aventura: { kind: "video", url: adventureVideo, poster: adventurePoster },
  pareja: { kind: "video", url: partnerVideo, poster: partnerPoster },
  voluntariado: { kind: "video", url: volunteeringVideo, poster: volunteeringPoster },
  tecnologia: { kind: "video", url: technologyVideo, poster: technologyPoster },
  salud: { kind: "video", url: healthVideo, poster: healthPoster },
  // Un operario en una línea de montaje: para variar de los de oficina.
  trabajo: { kind: "video", url: workVideo, poster: workPoster },
  // Sin meditar, que ya sale en la página: caminar descalza, despacio, por un campo al atardecer.
  espiritualidad: { kind: "video", url: spiritualityVideo, poster: spiritualityPoster },
  // Una pareja ante una pizarra con sus cuentas (ChatGPT). En móvil se recorta hacia ellos y la pizarra.
  economia: { kind: "image", url: financesImage, aiGenerated: true, position: "72% 40%" },
  formacion: { kind: "video", url: learningVideo, poster: learningPoster },
};

/**
 * La imagen de Familia, según lo que la persona ha contestado en "Tu familia" (decisión del autor, 18 dic.):
 * una mesa vista desde arriba, solo manos, sin caras, para que cualquiera pueda verse en ella. Con hijos,
 * la de las manos pequeñas y el juego de mesa; si no, con mascotas, la del perro; si no (o sin responder),
 * solo adultos (la del perro, recortada por debajo de él). Las tres, generadas por el autor con ChatGPT.
 * En móvil, la del perro se recorta hacia él.
 */
export function familyMedia(answers: FamilyAnswers | null): CategoryMedia {
  if (answers?.children === "yes") return { kind: "image", url: familyKidsImage, aiGenerated: true, position: "55% 40%" };
  if (answers && answers.pets.length > 0) return { kind: "image", url: familyPetImage, aiGenerated: true, position: "75% 30%" };
  return { kind: "image", url: familyAdultsImage, aiGenerated: true, position: "45% 50%" };
}

/**
 * La canción de cada página. Procedencia: "Happy Whistling Ukulele" (Rafael Krux), "Space Ambience" (Alexander Nakarada), "House I Aquabeat" (Deporte), "Expedition" (Aventura), "Romantic Inspiration" (Pareja) "Morning Snowflake" (Familia), "Rain" (Voluntariado) "Adding the Sun" (Kevin MacLeod, Salud) y "One Step Closer" (Rafael Krux, Trabajo), de FreePD
 * (dominio público, CC0), de la copia de archive.org/details/freepd.
 */
export const CATEGORY_SONGS: Partial<Record<CategoryPageKey, string>> = { vidaSocial: socialSong, espiritualidad: spiritualitySong, deporte: sportSong, aventura: adventureSong, pareja: partnerSong, familia: familySong, voluntariado: volunteeringSong, salud: healthSong, trabajo: workSong };

/**
 * Canciones de temporada, que sustituyen a la de todo el año en esas fechas
 * (decisión del autor, 18 dic.): en Familia, "We Wish You a Merry Christmas"
 * (FreePD, CC0) del 1 de diciembre al 6 de enero; el resto del año, una cálida
 * que no es de ninguna fiesta.
 */
const SEASONAL_SONGS: { key: CategoryPageKey; from: MonthDay; to: MonthDay; url: string }[] = [{ key: "familia", from: { month: 12, day: 1 }, to: { month: 1, day: 6 }, url: familyChristmasSong }];

/** La canción de una página hoy: la de temporada, si toca; si no, la de todo el año. */
export function categorySong(key: CategoryPageKey, now: Date): string | undefined {
  return SEASONAL_SONGS.find((song) => song.key === key && isInSeason(now, song))?.url ?? CATEGORY_SONGS[key];
}

/** La de "Medita ahora": lenta, no la de la página. "Kalimba Relaxation Music" (Kevin MacLeod), también de FreePD (CC0). */
export const MEDITATION_MUSIC = meditationMusic;

/** El fondo de "Medita ahora": un rincón preparado para meditar, sin nadie. Generada con IA por el autor (ChatGPT). */
export const MEDITATION_IMAGE = meditationImage;

/**
 * El fondo de «Respira», en Salud: alguien sentada en el suelo mirando por un ventanal a un jardín. Foto de
 * Cao Duck Long en Pexels (20584389, Pexels License), recortada para dejar fuera la cámara y su correa (con logotipo), un ventilador
 * con etiqueta y una escultura. Dos tamaños, para no bajar la grande en móvil.
 */
export const BREATHE_IMAGE = { url: breatheImage, srcSet: `${breatheImageSmall} 828w, ${breatheImage} 1672w` };
