/**
 * Las cinco franjas diagonales de las cabeceras de categoría (`categoryHeroes.ts`): cada imagen es cinco
 * escenas separadas por cuatro líneas inclinadas. Al entrar en la página, cada franja llega deslizándose
 * a lo largo de su propia inclinación, una desde abajo y la siguiente desde arriba, hasta encajar.
 */

/** Una línea entre franjas: dónde corta el borde de arriba y el de abajo de la imagen, en fracción del ancho. */
export type StripLine = readonly [top: number, bottom: number];

/** Las líneas medidas en una imagen y su proporción (ancho / alto), para encajarla igual que `cover`. */
export interface HeroStripLayout {
  aspect: number;
  lines: readonly [StripLine, StripLine, StripLine, StripLine];
}

export interface StripShape {
  /** El borde izquierdo y el derecho de la franja. */
  left: StripLine;
  right: StripLine;
  /** De dónde llega, en fracciones del ancho (`x`) y del alto (`y`) de la imagen. */
  from: { x: number; y: number };
}

/** Cuánto se desplaza cada franja: algo más que su alto, para que empiece fuera de la imagen. */
const TRAVEL = 1.15;

export function stripShapes(lines: readonly StripLine[]): StripShape[] {
  const edges: StripLine[] = [[0, 0], ...lines, [1, 1]];
  return edges.slice(1).map((right, index) => {
    const left = edges[index];
    // La inclinación de la franja: la media de sus líneas interiores (las de los extremos son los bordes de la imagen).
    const inner = [left, right].filter((line) => lines.includes(line));
    const lean = inner.reduce((sum, [top, bottom]) => sum + (bottom - top), 0) / inner.length;
    const direction = index % 2 === 0 ? 1 : -1;
    return { left, right, from: { x: lean * TRAVEL * direction, y: TRAVEL * direction } };
  });
}
