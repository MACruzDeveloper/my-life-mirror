import { HERO_MIRROR, type CoverLayout, type Size } from "./mirrorGeometry";

/**
 * La geometría del túnel del espejo (plan de la portada, fase 7), sin Three.js: se prueba sola y la usan
 * `tunnelScene.ts` (el shader) y `MirrorTunnel.tsx` (las quejas, en HTML).
 *
 * El túnel es lo que se ve entre dos espejos enfrentados: el espejo dentro del espejo, cada vez más
 * pequeño. Una sola medida lo mueve todo, la profundidad (`depth`): 0 es la foto tal cual; 1, la cámara
 * ya ha cruzado el primer espejo; cada unidad más, un reflejo más adentro.
 */

export interface Point {
  x: number;
  y: number;
}

/**
 * El cristal del espejo de la primera imagen, como rectángulo (centro y medio ancho y alto, en píxeles de
 * la imagen): sale de `HERO_MIRROR`, con el borde de arriba y la base inclinados tomados por su punto medio.
 */
const { glass, top, base } = HERO_MIRROR;
const glassTop = (top.left + top.right) / 2;
const glassBase = (base.left + base.right) / 2;
export const TUNNEL_GLASS = {
  center: { x: glass.x + glass.width / 2, y: (glassTop + glassBase) / 2 },
  half: { x: glass.width / 2, y: (glassBase - glassTop) / 2 },
} as const;

/**
 * - `travel`: cuántas pantallas de desplazamiento dura el túnel (unos 5 s bajando con la rueda).
 * - `shrink`: cuánto más pequeño es cada reflejo que el anterior.
 * - `depth`: cuántos reflejos se cruzan antes de salir a la luz.
 */
export const TUNNEL = { travel: 4, shrink: 0.6, depth: 5 } as const;

/** Cuánto se ha recorrido del tramo del túnel (0-1), según dónde está su borde de arriba. */
export function tunnelProgress(top: number, height: number, viewportHeight: number): number {
  const run = height - viewportHeight;
  if (run <= 0) return 0;
  return clamp01(-top / run);
}

export interface TunnelState {
  /** Cuántos reflejos se han cruzado (0: la foto). */
  depth: number;
  /** Dentro del cristal, del reflejo de la foto (0) al túnel (1): lo pequeño de la foto no aguanta el zoom. */
  tunnel: number;
  /** La salida, de 0 a 1: la luz se abre en el fondo y deja ver la imagen del amanecer, entera al final. */
  reveal: number;
  /** El velo de la primera parte (1: igual que en ella, para que no se note el paso). */
  overlay: number;
}

/**
 * Qué se ve en cada punto del recorrido. El 80 % es el túnel; el final, la salida a la luz, que acaba un
 * poco antes del final para que la descripción llegue con la imagen ya entera. La entrada es lenta: el
 * paso de la foto a los reflejos se reparte en algo más de un reflejo, sin oscurecer de golpe.
 */
export function tunnelState(progress: number): TunnelState {
  const travelled = smooth(clamp01(progress / 0.8));
  const depth = TUNNEL.depth * travelled;
  return {
    depth,
    tunnel: smoothstep(0.25, 1.4, depth),
    reveal: smoothstep(0.7, 0.95, progress),
    overlay: 1 - smoothstep(0, 2, depth),
  };
}

export interface TunnelCamera {
  /** Cuánto se ha acercado: lo que mide 1 en la foto mide esto en pantalla. */
  scale: number;
  /** El punto de la escena que queda en el centro de la pantalla (píxeles de la imagen). */
  pivot: Point;
  /** El punto de la foto que `cover` pone en el centro de la pantalla. */
  centerInImage: Point;
  /** Un punto de la escena (en píxeles de la imagen), en píxeles de la pantalla. */
  toScreen(point: Point): Point;
}

/**
 * La cámara para una profundidad. Al principio, el encuadre de la foto (`cover`); en el primer reflejo,
 * se acerca al espejo y lo lleva al centro de la pantalla; después, solo avanza.
 */
export function tunnelCamera(depth: number, cover: CoverLayout, viewport: Size): TunnelCamera {
  const scale = TUNNEL.shrink ** -depth;
  const centerInImage = { x: (viewport.width / 2 - cover.offsetX) / cover.scale, y: (viewport.height / 2 - cover.offsetY) / cover.scale };
  const towards = smooth(clamp01(depth));
  const pivot = {
    x: centerInImage.x + (TUNNEL_GLASS.center.x - centerInImage.x) * towards,
    y: centerInImage.y + (TUNNEL_GLASS.center.y - centerInImage.y) * towards,
  };
  return {
    scale,
    pivot,
    centerInImage,
    toScreen: (point) => ({
      x: cover.offsetX + (centerInImage.x + (point.x - pivot.x) * scale) * cover.scale,
      y: cover.offsetY + (centerInImage.y + (point.y - pivot.y) * scale) * cover.scale,
    }),
  };
}

/**
 * Dónde aparece cada pensamiento: en qué reflejo (`level`; 1 es el primero dentro del espejo) y en qué
 * punto de su marco, en medios anchos y medios altos del cristal desde su centro (`x`, `y`; más de 1, fuera
 * del cristal, en la sala del reflejo); y a la cabeza de qué reflejo apunta su punta (`towards`). Repartidos a un lado y a otro, a distintas alturas: el bocadillo ya
 * dice que es un pensamiento, no hace falta que salga de la cabeza.
 */
export const TUNNEL_COMPLAINTS = [
  { level: 2, x: -1.3, y: -0.5, towards: 2 },
  { level: 3, x: 1.25, y: -0.05, towards: 3 },
  { level: 4, x: -1.2, y: 0.4, towards: 3 },
] as const;

/** La cabeza de la figura en la foto (píxeles de la imagen), medida a mano. */
const FIGURE_HEAD = { x: 795, y: 262 } as const;

/**
 * Hacia dónde apunta la punta de un bocadillo: a la cabeza de la figura en el reflejo `towards` (la más
 * cercana cuando se lee). Un vector de longitud 1, en pantalla: la cámara solo escala y desplaza, así que
 * la dirección no cambia mientras se baja.
 */
export function complaintGaze(complaint: (typeof TUNNEL_COMPLAINTS)[number]): Point {
  const from = complaintAnchor(complaint).point;
  const size = TUNNEL.shrink ** complaint.towards;
  const to = { x: TUNNEL_GLASS.center.x + (FIGURE_HEAD.x - TUNNEL_GLASS.center.x) * size, y: TUNNEL_GLASS.center.y + (FIGURE_HEAD.y - TUNNEL_GLASS.center.y) * size };
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  return { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
}

/** El punto de un pensamiento en la escena (píxeles de la imagen) y su tamaño frente al primer espejo. */
export function complaintAnchor({ level, x, y }: (typeof TUNNEL_COMPLAINTS)[number]): { point: Point; size: number } {
  const size = TUNNEL.shrink ** level;
  return {
    point: { x: TUNNEL_GLASS.center.x + x * TUNNEL_GLASS.half.x * size, y: TUNNEL_GLASS.center.y + y * TUNNEL_GLASS.half.y * size },
    size,
  };
}

/**
 * Los velos de las dos imágenes de la portada, de arriba abajo (arriba, a media altura, abajo): el texto
 * blanco se lee gracias a ellos. El túnel los repite en el shader para que no se note dónde empieza ni
 * dónde acaba. Si se cambian, se vuelve a medir el contraste.
 */
export const HERO_VEILS = { first: [0.18, 0.3, 0.72], second: [0.3, 0.3, 0.72] } as const;
/** El color de los velos (casi negro, azulado), en 0-255. */
export const VEIL_RGB = [8, 14, 20] as const;

/** Un velo como degradado de CSS, con su tramo de arriba hasta el 45 % de la altura. */
export function veilGradient([top, middle, bottom]: readonly [number, number, number]): string {
  const color = (alpha: number) => `rgba(${VEIL_RGB.join(", ")}, ${alpha})`;
  return `linear-gradient(${color(top)} 0%, ${color(middle)} 45%, ${color(bottom)} 100%)`;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

/** Una transición suave de 0 a 1 entre dos valores, como la de GLSL. */
export function smoothstep(from: number, to: number, value: number): number {
  return smooth(clamp01((value - from) / (to - from)));
}
