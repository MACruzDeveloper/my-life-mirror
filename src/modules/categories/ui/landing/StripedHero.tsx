import type { CSSProperties } from "react";
import Box from "@mui/material/Box";
import type { CategoryHero } from "../categoryHeroes";
import { stripShapes, type HeroStripLayout, type StripLine } from "./heroStrips";

/** Desde qué ancho se usa la imagen grande (el mismo corte que la cabecera sin franjas). */
const DESKTOP_MEDIA = "(min-width: 600px)";

/** La franja recortada: un píxel de más por la derecha, para que no quede una rendija entre dos franjas quietas. */
function clipPath(left: StripLine, right: StripLine): string {
  const at = (fraction: number, extra = "") => `calc(${(fraction * 100).toFixed(2)}%${extra})`;
  return `polygon(${at(left[0])} 0, ${at(right[0], " + 1px")} 0, ${at(right[1], " + 1px")} 100%, ${at(left[1])} 100%)`;
}

/**
 * La imagen de cabecera en cinco franjas, una por escena. Al entrar en la página, cada una llega
 * deslizándose por su inclinación, por turnos desde abajo y desde arriba (skin.css, `.mlm-strip`), y
 * se quedan quietas: la imagen entera. Con «reducir movimiento», quieta desde el principio.
 *
 * Las cinco copias son la misma imagen (se descarga una vez), sobre una caja con su proporción que
 * cubre la cabecera como `object-fit: cover`: así las líneas medidas en la imagen caen en su sitio.
 */
export function StripedHero({ hero, strips }: { hero: CategoryHero; strips: HeroStripLayout }) {
  return (
    <Box sx={{ position: "absolute", inset: 0, overflow: "hidden", containerType: "size" }}>
      <Box sx={{ position: "absolute", top: "50%", left: "50%", width: `max(100cqw, ${strips.aspect.toFixed(4)} * 100cqh)`, aspectRatio: strips.aspect.toFixed(4), translate: "-50% -50%" }}>
        {stripShapes(strips.lines).map((strip, index) => (
          <picture key={index}>
            <source media={DESKTOP_MEDIA} srcSet={hero.desktop} />
            <img
              src={hero.mobile}
              alt=""
              className="mlm-strip"
              style={{ "--strip-clip": clipPath(strip.left, strip.right), "--strip-from": `${(strip.from.x * 100).toFixed(2)}% ${(strip.from.y * 100).toFixed(2)}%`, "--strip-order": index } as CSSProperties}
            />
          </picture>
        ))}
      </Box>
    </Box>
  );
}
