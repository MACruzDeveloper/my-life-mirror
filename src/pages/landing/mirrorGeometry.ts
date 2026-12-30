/**
 * La geometría de la escena del espejo (plan de la portada, fase 6), sin Three.js: se prueba sola y la
 * usa `mirrorScene.ts` para colocar el plano justo encima del espejo de la imagen.
 */

export interface Size {
  width: number;
  height: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Cómo coloca el navegador una imagen con `background-size: cover` y `background-position: center`. */
export interface CoverLayout {
  scale: number;
  offsetX: number;
  offsetY: number;
}

export function coverLayout(image: Size, viewport: Size): CoverLayout {
  const scale = Math.max(viewport.width / image.width, viewport.height / image.height);
  return {
    scale,
    offsetX: (viewport.width - image.width * scale) / 2,
    offsetY: (viewport.height - image.height * scale) / 2,
  };
}

/** Un rectángulo en píxeles de la imagen, en píxeles de la pantalla. */
export function toScreenRect(layout: CoverLayout, rect: Rect): Rect {
  return {
    x: layout.offsetX + rect.x * layout.scale,
    y: layout.offsetY + rect.y * layout.scale,
    width: rect.width * layout.scale,
    height: rect.height * layout.scale,
  };
}

/** Desde qué ancho se carga la escena: por debajo, la imagen y la línea en CSS (decisión del autor, 28 dic.). */
export const MIRROR_MIN_WIDTH = 900;

export interface MirrorEnvironment {
  width: number;
  finePointer: boolean;
  reducedMotion: boolean;
  saveData: boolean;
  webgl2: boolean;
  /** La memoria del aparato en GB (`navigator.deviceMemory`, solo en Chrome y los basados en él). */
  memory?: number;
}

/** Solo en escritorio y con ratón, sin «reducir movimiento» ni ahorro de datos, y si el navegador tiene WebGL2. */
export function canShowMirror(env: MirrorEnvironment): boolean {
  return env.width >= MIRROR_MIN_WIDTH && env.finePointer && !env.reducedMotion && !env.saveData && env.webgl2;
}

/** Por debajo de esta memoria (GB), sin túnel: un móvil sencillo no lo movería con soltura. */
const TUNNEL_MIN_MEMORY = 4;

/**
 * El túnel (fase 7), en cualquier pantalla, también táctil: no responde al ratón, solo al desplazamiento.
 * Nunca con «reducir movimiento», ahorro de datos, sin WebGL2 o con poca memoria (si el navegador no la
 * dice, se da por buena).
 */
export function canShowTunnel(env: MirrorEnvironment): boolean {
  return !env.reducedMotion && !env.saveData && env.webgl2 && (env.memory === undefined || env.memory >= TUNNEL_MIN_MEMORY);
}

/**
 * Lo medido en la imagen de la portada (1672 × 941, `portada-a-1672.webp`). Si se cambia la imagen,
 * se vuelve a medir.
 * - `glass`: el rectángulo que contiene el cristal, del canto izquierdo al derecho. El borde de arriba y
 *   la base van inclinados (perspectiva): `top` y `base` dan su altura en el canto izquierdo y en el
 *   derecho, y el efecto se recorta con esas dos líneas.
 * - `figure`: el borde de la figura, que está delante del espejo: su mano tapa el canto izquierdo a
 *   media altura; de ahí a la izquierda no se deforma nada.
 * - `window`: el ventanal con lluvia, a la izquierda. Lo que tiene delante no se moja: la figura (su
 *   silueta, en `portada-a-mask.png`, recortada a este rectángulo) y la planta (`plant`).
 */
export const HERO_MIRROR = {
  image: { width: 1672, height: 941 },
  glass: { x: 852, y: 86, width: 268, height: 571 },
  top: { left: 133, right: 86 },
  base: { left: 625, right: 657 },
  figure: { from: { x: 858, y: 480 }, to: { x: 858, y: 941 } },
  window: { x: 0, y: 0, width: 812, height: 478 },
  plant: { x: 0, y: 335, width: 130, height: 143 },
} as const;

/**
 * Dónde está el canto izquierdo del espejo dentro de cada imagen de la primera parte (en píxeles de la
 * imagen, medido): casi en el centro. La línea de luz se enciende sobre él (en CSS en la portada y en el
 * shader del túnel, que la repite al empezar). Si se cambia la imagen, se vuelve a medir, y también hasta
 * dónde se ve el canto (`.mlm-seam`, en skin.css).
 */
export const HERO_SEAM = {
  mobile: { x: 412, width: 828, height: 920 },
  desktop: { x: 850, width: 1672, height: 941 },
} as const;

/** El centro del cristal en cada imagen de la portada (px), hacia donde se acerca la foto al bajar sin túnel. */
export const HERO_GLASS_CENTER = {
  mobile: { x: 546, y: 364, width: 828, height: 920 },
  desktop: { x: 986, y: 375, width: 1672, height: 941 },
} as const;

/** Lo poco que llueve con el ratón junto al espejo o al otro lado: la tormenta no se para del todo. */
const RAIN_FLOOR = 0.25;

/**
 * Cuánto llueve en el ventanal según dónde esté el ratón (0-1): a tope a la izquierda, en el ruido, y
 * cada vez menos al acercarse al espejo, donde empieza la calma. `mirrorX`: el canto, en la pantalla.
 */
export function rainLevel(pointerX: number, mirrorX: number): number {
  const t = Math.min(1, Math.max(0, pointerX / mirrorX));
  const eased = t * t * (3 - 2 * t);
  return 1 - (1 - RAIN_FLOOR) * eased;
}
