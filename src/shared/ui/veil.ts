/**
 * El velo oscuro que va sobre las fotos de la portada y de los «capítulos» (los primeros pasos tras
 * registrarse): el texto blanco se lee gracias a él. Si se cambia, se vuelve a medir el contraste en la
 * zona más clara de cada foto.
 */

/** El color de los velos (casi negro, azulado), en 0-255. */
export const VEIL_RGB = [8, 14, 20] as const;

/** Un velo como degradado de CSS (arriba, a media altura, abajo), con su tramo de arriba hasta el 45 % de la altura. */
export function veilGradient([top, middle, bottom]: readonly [number, number, number]): string {
  const color = (alpha: number) => `rgba(${VEIL_RGB.join(", ")}, ${alpha})`;
  return `linear-gradient(${color(top)} 0%, ${color(middle)} 45%, ${color(bottom)} 100%)`;
}

/**
 * Un velo de izquierda a derecha (izquierda, mitad, derecha), para el texto alineado a la izquierda: la foto
 * se ve entera a la derecha. Con el texto en la mitad izquierda, lo que va bajo él tiene que pasar de 0,56
 * para que el blanco llegue a 4,5:1 incluso sobre el blanco de la foto.
 */
export function sideVeil([left, middle, right]: readonly [number, number, number]): string {
  const color = (alpha: number) => `rgba(${VEIL_RGB.join(", ")}, ${alpha})`;
  return `linear-gradient(90deg, ${color(left)} 0%, ${color(middle)} 55%, ${color(right)} 100%)`;
}
