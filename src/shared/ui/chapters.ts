import chapterOne from "../../assets/interview/capitulo-1-1672.webp";
import chapterOneSmall from "../../assets/interview/capitulo-1-828.webp";
import chapterTwo from "../../assets/interview/capitulo-2-1672.webp";
import chapterTwoSmall from "../../assets/interview/capitulo-2-828.webp";
import chapterThree from "../../assets/interview/capitulo-3-1672.webp";
import chapterThreeSmall from "../../assets/interview/capitulo-3-828.webp";
import chapterFour from "../../assets/interview/capitulo-4-1672.webp";
import chapterFourSmall from "../../assets/interview/capitulo-4-828.webp";
import { type SxProps, type Theme, alpha } from "@mui/material/styles";
import { sideVeil, veilGradient } from "./veil";

/** Una foto de capítulo, en sus dos tamaños (828 y 1672 px de ancho). */
export interface Chapter {
  mobile: string;
  desktop: string;
}

/**
 * Los «capítulos»: los primeros pasos tras registrarse continúan la serie de imágenes de la portada, en la
 * misma sala y con el mismo espejo («un mismo espejo, muchas vidas»: cada capítulo puede tener otra persona). Generadas con IA (ChatGPT) a partir de las de la portada.
 */
export const CHAPTERS = {
  /** 1. «Empecemos por conocerte»: la mañana siguiente, una silla vacía frente al espejo. */
  welcome: { mobile: chapterOneSmall, desktop: chapterOne },
  /** 2. La introducción de la entrevista: sentada frente al espejo, con la libreta abierta. */
  interviewIntro: { mobile: chapterTwoSmall, desktop: chapterTwo },
  /** 3. Elegir de qué hablar: otra persona, frente a una estantería con cosas de distintas partes de una vida. */
  interviewCategories: { mobile: chapterThreeSmall, desktop: chapterThree },
  /** 4. Las preguntas: al atardecer, otra persona escribe en la libreta frente al espejo. */
  interviewQuestions: { mobile: chapterFourSmall, desktop: chapterFour },
} satisfies Record<string, Chapter>;

/**
 * El velo de los capítulos. En móvil el texto ocupa todo el ancho: parejo, con 0,6 como mínimo (las fotos son de
 * día y la ventana es casi blanca; así el blanco pasa de 4,5:1). Desde `md`, el texto va a la izquierda y la foto
 * se ve a la derecha casi sin velo.
 */
export const CHAPTER_VEIL = { xs: veilGradient([0.6, 0.6, 0.75]), md: sideVeil([0.74, 0.6, 0.12]) };

/** El contenedor de un capítulo: la foto (fija) se queda dentro de él (`clip-path`), y lo de delante va en blanco. */
export const CHAPTER_CONTAINER_SX = { position: "relative", clipPath: "inset(0)", color: "common.white" } satisfies SxProps<Theme>;

/** Un botón desactivado sobre la foto oscura: el gris de MUI no se veía; aquí, blanco translúcido. */
export const DISABLED_ON_IMAGE_SX = {
  "&.Mui-disabled": { bgcolor: (theme: Theme) => alpha(theme.palette.common.white, 0.18), color: (theme: Theme) => alpha(theme.palette.common.white, 0.7) },
} satisfies SxProps<Theme>;
