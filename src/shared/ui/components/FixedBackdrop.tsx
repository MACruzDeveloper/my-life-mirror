import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import type { SxProps, Theme } from "@mui/material/styles";

/**
 * Una imagen de fondo que no se mueve mientras el contenido se desplaza sobre ella
 * (UX-08). Es decorativa: no se anuncia. Lleva una capa encima (`overlay`, un
 * degradado CSS) para que lo que va delante se lea.
 *
 * Dentro de un contenedor con `clip-path: inset(0)` queda recortada a ese
 * contenedor: es lo que da el efecto de cortina entre dos imágenes, también en
 * iOS, donde `background-attachment: fixed` no funciona. Sin ese contenedor,
 * ocupa toda la pantalla detrás de la página.
 *
 * `children` va entre la imagen y el degradado (la línea de luz de la portada). La imagen y
 * `children` van en una capa propia, que se puede animar sin mover el degradado (`layerClassName`
 * y `layerSx`: el acercamiento al espejo de la portada en móvil).
 *
 * Quien pide menos movimiento en su dispositivo ve la imagen desplazarse con la
 * página, sin el efecto.
 *
 * Mide siempre la pantalla con la barra del navegador escondida (`100vh`, que en
 * móvil es la mayor), no lo que se ve en cada momento: con `inset: 0`, al bajar y
 * esconderse la barra la capa crecía, la imagen se reencuadraba de golpe y su velo
 * dejaba un corte (29 dic.).
 */
export function FixedBackdrop({
  mobile,
  desktop,
  overlay,
  fallbackColor,
  children,
  layerClassName,
  layerSx,
}: {
  mobile: string;
  desktop: string;
  /** Un degradado CSS, o uno por tamaño de pantalla (`{ xs, md }`). */
  overlay: string | { xs: string; md: string };
  fallbackColor: string;
  children?: ReactNode;
  layerClassName?: string;
  layerSx?: SxProps<Theme>;
}) {
  return (
    <Box
      aria-hidden
      sx={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100vh",
        zIndex: -1,
        backgroundColor: fallbackColor,
        "@media (prefers-reduced-motion: reduce)": { position: "absolute" },
      }}
    >
      <Box
        className={layerClassName}
        sx={[
          { position: "absolute", inset: 0, backgroundImage: { xs: `url(${mobile})`, sm: `url(${desktop})` }, backgroundSize: "cover", backgroundPosition: "center" },
          ...(Array.isArray(layerSx) ? layerSx : [layerSx]),
        ]}
      >
        {children}
      </Box>
      {/* El degradado, en su propia capa: encima de la imagen y de lo que vaya entre las dos (la línea de luz
          de la portada), para que el texto de delante no pierda contraste. */}
      <Box sx={{ position: "absolute", inset: 0, backgroundImage: overlay }} />
    </Box>
  );
}
