import { describe, expect, it } from "vitest";
import { coverLayout } from "../../../src/pages/landing/mirrorGeometry";
import { TUNNEL_FRAMES, tunnelCamera, tunnelProgress, tunnelState } from "../../../src/pages/landing/tunnelGeometry";

describe("el túnel del espejo (plan de la portada, fase 7)", () => {
  it("avanza solo mientras se baja por su tramo: antes, la foto; después, la imagen del amanecer entera", () => {
    // El tramo mide 5 pantallas: se recorre de su borde de arriba (en lo alto de la pantalla) hasta que queda una.
    expect(tunnelProgress(900, 4500, 900)).toBe(0);
    expect(tunnelProgress(0, 4500, 900)).toBe(0);
    expect(tunnelProgress(-1800, 4500, 900)).toBe(0.5);
    expect(tunnelProgress(-3600, 4500, 900)).toBe(1);
    expect(tunnelProgress(-5000, 4500, 900)).toBe(1);

    // Al principio no se distingue de la foto de la primera parte, con su velo; al final, la segunda imagen entera.
    expect(tunnelState(0)).toEqual({ depth: 0, tunnel: 0, reveal: 0, overlay: 1 });
    expect(tunnelState(1).reveal).toBe(1);
  });

  // En el móvil, con su imagen (828 × 920) y en vertical; en la tableta y el escritorio, con la ancha.
  it.each([
    ["desktop", { width: 1440, height: 900 }],
    ["mobile", { width: 390, height: 844 }],
  ] as const)("la cámara parte del encuadre de la foto y acaba con el espejo en el centro de la pantalla (%s)", (name, viewport) => {
    const frame = TUNNEL_FRAMES[name];
    const cover = coverLayout(frame.image, viewport);
    const corner = { x: 100, y: 50 };
    const atStart = tunnelCamera(0, frame, cover, viewport);
    expect(atStart.toScreen(corner).x).toBeCloseTo(cover.offsetX + corner.x * cover.scale);
    expect(atStart.toScreen(corner).y).toBeCloseTo(cover.offsetY + corner.y * cover.scale);
    expect(atStart.scale).toBe(1);

    const inside = tunnelCamera(2, frame, cover, viewport);
    expect(inside.toScreen(frame.glass.center).x).toBeCloseTo(viewport.width / 2);
    expect(inside.toScreen(frame.glass.center).y).toBeCloseTo(viewport.height / 2);
    // Cada nivel del túnel, más cerca: lo de dentro crece.
    expect(inside.scale).toBeGreaterThan(tunnelCamera(1, frame, cover, viewport).scale);
  });
});
