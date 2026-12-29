import adventureDesktop from "../../../assets/categories/aventura-1672.webp";
import adventureMobile from "../../../assets/categories/aventura-828.webp";
import sportDesktop from "../../../assets/categories/deporte-1672.webp";
import sportMobile from "../../../assets/categories/deporte-828.webp";
import financeDesktop from "../../../assets/categories/economia-1672.webp";
import financeMobile from "../../../assets/categories/economia-828.webp";
import familyDesktop from "../../../assets/categories/familia-1672.webp";
import familyMobile from "../../../assets/categories/familia-828.webp";
import learningDesktop from "../../../assets/categories/formacion-1672.webp";
import learningMobile from "../../../assets/categories/formacion-828.webp";
import partnerDesktop from "../../../assets/categories/pareja-1672.webp";
import partnerMobile from "../../../assets/categories/pareja-828.webp";
import healthDesktop from "../../../assets/categories/salud-1672.webp";
import healthMobile from "../../../assets/categories/salud-828.webp";
import spiritualityDesktop from "../../../assets/categories/espiritualidad-1672.webp";
import spiritualityMobile from "../../../assets/categories/espiritualidad-828.webp";
import technologyDesktop from "../../../assets/categories/tecnologia-1672.webp";
import technologyMobile from "../../../assets/categories/tecnologia-828.webp";
import workDesktop from "../../../assets/categories/trabajo-1672.webp";
import workMobile from "../../../assets/categories/trabajo-828.webp";
import socialLifeDesktop from "../../../assets/categories/vidaSocial-1672.webp";
import socialLifeMobile from "../../../assets/categories/vidaSocial-828.webp";
import volunteeringDesktop from "../../../assets/categories/voluntariado-1672.webp";
import volunteeringMobile from "../../../assets/categories/voluntariado-828.webp";
import type { CategoryPageKey } from "./categoryPages";
import type { HeroStripLayout } from "./landing/heroStrips";

/**
 * La imagen de cabecera de cada página de categoría, en dos tamaños (como la
 * portada, UX-08): 1672 px de ancho para escritorio y 828 para móvil, en WebP.
 * Generadas con IA y elegidas por el autor (`src/assets/categories/<clave>-1672.webp`
 * y `-828.webp`); la página lo dice. Cada página tiene la suya: una página nueva no compila sin su imagen.
 */
export interface CategoryHero {
  desktop: string;
  mobile: string;
  /**
   * La imagen (generada con IA) tiene elementos que pueden recordar a marcas reales, aunque sin
   * logotipos: la página lo aclara al pie. En Deporte, los colores del coche de Fórmula 1; en
   * Tecnología, la forma de las gafas de realidad virtual y del dron.
   */
  resemblesBrands?: boolean;
  /**
   * Las cuatro líneas entre sus cinco escenas, medidas en la imagen: al entrar, las franjas llegan
   * deslizándose (`StripedHero`). Sin ellas (una imagen subida desde administración), la imagen quieta.
   */
  strips?: HeroStripLayout;
}

/** Las de la app miden 1672 × 1015; Trabajo, 1672 × 941. */
const STANDARD_ASPECT = 1672 / 1015;

export const CATEGORY_HEROES: Record<CategoryPageKey, CategoryHero> = {
  aventura: { desktop: adventureDesktop, mobile: adventureMobile, strips: { aspect: STANDARD_ASPECT, lines: [[0.220, 0.079], [0.435, 0.299], [0.646, 0.513], [0.855, 0.712]] } },
  deporte: { desktop: sportDesktop, mobile: sportMobile, resemblesBrands: true, strips: { aspect: STANDARD_ASPECT, lines: [[0.231, 0.139], [0.435, 0.340], [0.647, 0.554], [0.845, 0.762]] } },
  economia: { desktop: financeDesktop, mobile: financeMobile, strips: { aspect: STANDARD_ASPECT, lines: [[0.249, 0.124], [0.450, 0.318], [0.676, 0.529], [0.866, 0.749]] } },
  espiritualidad: { desktop: spiritualityDesktop, mobile: spiritualityMobile, strips: { aspect: STANDARD_ASPECT, lines: [[0.242, 0.117], [0.439, 0.318], [0.638, 0.512], [0.851, 0.723]] } },
  familia: { desktop: familyDesktop, mobile: familyMobile, strips: { aspect: STANDARD_ASPECT, lines: [[0.243, 0.118], [0.438, 0.322], [0.657, 0.538], [0.867, 0.751]] } },
  formacion: { desktop: learningDesktop, mobile: learningMobile, strips: { aspect: STANDARD_ASPECT, lines: [[0.244, 0.109], [0.431, 0.310], [0.657, 0.520], [0.876, 0.733]] } },
  pareja: { desktop: partnerDesktop, mobile: partnerMobile, strips: { aspect: STANDARD_ASPECT, lines: [[0.244, 0.123], [0.437, 0.325], [0.664, 0.541], [0.870, 0.743]] } },
  salud: { desktop: healthDesktop, mobile: healthMobile, strips: { aspect: STANDARD_ASPECT, lines: [[0.246, 0.120], [0.450, 0.321], [0.648, 0.521], [0.858, 0.724]] } },
  tecnologia: { desktop: technologyDesktop, mobile: technologyMobile, resemblesBrands: true, strips: { aspect: STANDARD_ASPECT, lines: [[0.237, 0.114], [0.441, 0.313], [0.663, 0.538], [0.870, 0.750]] } },
  vidaSocial: { desktop: socialLifeDesktop, mobile: socialLifeMobile, strips: { aspect: STANDARD_ASPECT, lines: [[0.239, 0.117], [0.446, 0.312], [0.659, 0.527], [0.862, 0.748]] } },
  voluntariado: { desktop: volunteeringDesktop, mobile: volunteeringMobile, strips: { aspect: STANDARD_ASPECT, lines: [[0.240, 0.118], [0.441, 0.311], [0.645, 0.519], [0.859, 0.733]] } },
  trabajo: { desktop: workDesktop, mobile: workMobile, strips: { aspect: 1672 / 941, lines: [[0.236, 0.112], [0.438, 0.327], [0.653, 0.542], [0.855, 0.750]] } },
};
