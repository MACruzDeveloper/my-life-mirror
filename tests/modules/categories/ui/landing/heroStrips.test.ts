import { describe, expect, it } from "vitest";
import { stripShapes } from "@modules/categories/ui/landing/heroStrips";

/** Las cuatro líneas entre franjas de una cabecera: dónde cortan el borde de arriba y el de abajo (fracción del ancho). */
const LINES = [
  [0.24, 0.12],
  [0.44, 0.31],
  [0.65, 0.52],
  [0.86, 0.74],
] as const;

describe("Las franjas de la cabecera de una categoría", () => {
  it("cubren la imagen entera, sin huecos: cada franja empieza donde acaba la anterior", () => {
    const strips = stripShapes(LINES);
    expect(strips).toHaveLength(5);
    expect(strips[0].left).toEqual([0, 0]);
    expect(strips[4].right).toEqual([1, 1]);
    for (let i = 1; i < strips.length; i++) expect(strips[i].left).toEqual(strips[i - 1].right);
  });

  it("entran por turnos desde abajo y desde arriba, cada una a lo largo de su propia inclinación", () => {
    const strips = stripShapes(LINES);
    expect(strips.map((strip) => Math.sign(strip.from.y))).toEqual([1, -1, 1, -1, 1]);
    // La segunda (de 0,24-0,12 a 0,44-0,31) se inclina de media 0,125 del ancho hacia la izquierda al bajar.
    expect(strips[1].from.x / strips[1].from.y).toBeCloseTo(-0.125);
    // La primera y la última, con su única línea interior: la de la imagen no cuenta.
    expect(strips[0].from.x / strips[0].from.y).toBeCloseTo(-0.12);
    expect(strips[4].from.x / strips[4].from.y).toBeCloseTo(-0.12);
    // Empiezan fuera de la imagen: se desplazan al menos su alto entero.
    for (const strip of strips) expect(Math.abs(strip.from.y)).toBeGreaterThanOrEqual(1);
  });
});
