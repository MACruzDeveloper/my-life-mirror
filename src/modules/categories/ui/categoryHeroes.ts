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
}

export const CATEGORY_HEROES: Record<CategoryPageKey, CategoryHero> = {
  aventura: { desktop: adventureDesktop, mobile: adventureMobile },
  deporte: { desktop: sportDesktop, mobile: sportMobile, resemblesBrands: true },
  economia: { desktop: financeDesktop, mobile: financeMobile },
  espiritualidad: { desktop: spiritualityDesktop, mobile: spiritualityMobile },
  familia: { desktop: familyDesktop, mobile: familyMobile },
  formacion: { desktop: learningDesktop, mobile: learningMobile },
  pareja: { desktop: partnerDesktop, mobile: partnerMobile },
  salud: { desktop: healthDesktop, mobile: healthMobile },
  tecnologia: { desktop: technologyDesktop, mobile: technologyMobile, resemblesBrands: true },
  vidaSocial: { desktop: socialLifeDesktop, mobile: socialLifeMobile },
  voluntariado: { desktop: volunteeringDesktop, mobile: volunteeringMobile },
  trabajo: { desktop: workDesktop, mobile: workMobile },
};
