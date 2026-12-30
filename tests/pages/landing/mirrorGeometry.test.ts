import { describe, expect, it } from "vitest";
import { canShowMirror, canShowTunnel, coverLayout, rainLevel, toScreenRect } from "@pages/landing/mirrorGeometry";

const IMAGE = { width: 1672, height: 941 };

describe("La escena del espejo (plan de la portada, fase 6)", () => {
  it("coloca el espejo en pantalla igual que `background-size: cover` coloca la imagen", () => {
    // 1440 × 900: manda el alto (900 / 941), y la imagen sobra por los lados.
    const layout = coverLayout(IMAGE, { width: 1440, height: 900 });
    expect(layout.scale).toBeCloseTo(900 / 941);
    expect(layout.offsetY).toBeCloseTo(0);
    expect(layout.offsetX).toBeCloseTo((1440 - 1672 * (900 / 941)) / 2);

    // El canto izquierdo del espejo (x = 828) queda donde lo pinta el navegador.
    const mirror = toScreenRect(layout, { x: 828, y: 0, width: 494, height: 858 });
    expect(mirror.x).toBeCloseTo(layout.offsetX + 828 * layout.scale);
    expect(mirror.width).toBeCloseTo(494 * layout.scale);

    // 1920 × 900: manda el ancho, y la imagen sobra por arriba y por abajo.
    const wide = coverLayout(IMAGE, { width: 1920, height: 900 });
    expect(wide.scale).toBeCloseTo(1920 / 1672);
    expect(wide.offsetX).toBeCloseTo(0);
    expect(wide.offsetY).toBeLessThan(0);
  });

  it("solo se carga en escritorio, con ratón, con movimiento, sin ahorro de datos y con WebGL2", () => {
    const desktop = { width: 1440, finePointer: true, reducedMotion: false, saveData: false, webgl2: true };
    expect(canShowMirror(desktop)).toBe(true);

    expect(canShowMirror({ ...desktop, width: 899 })).toBe(false);
    expect(canShowMirror({ ...desktop, finePointer: false })).toBe(false);
    expect(canShowMirror({ ...desktop, reducedMotion: true })).toBe(false);
    expect(canShowMirror({ ...desktop, saveData: true })).toBe(false);
    expect(canShowMirror({ ...desktop, webgl2: false })).toBe(false);
  });

  it("el túnel, también en el móvil y la tableta, pero no con «reducir movimiento», ahorro de datos, sin WebGL2 o con poca memoria", () => {
    const phone = { width: 390, finePointer: false, reducedMotion: false, saveData: false, webgl2: true, memory: 8 };
    expect(canShowTunnel(phone)).toBe(true);
    // Safari y Firefox no dicen la memoria: se da por buena.
    expect(canShowTunnel({ ...phone, memory: undefined })).toBe(true);

    expect(canShowTunnel({ ...phone, memory: 2 })).toBe(false);
    expect(canShowTunnel({ ...phone, reducedMotion: true })).toBe(false);
    expect(canShowTunnel({ ...phone, saveData: true })).toBe(false);
    expect(canShowTunnel({ ...phone, webgl2: false })).toBe(false);
  });

  it("la lluvia arrecia con el ratón a la izquierda y se calma al acercarse al espejo, sin llegar a pararse", () => {
    const mirrorX = 700;
    expect(rainLevel(0, mirrorX)).toBeCloseTo(1);
    expect(rainLevel(350, mirrorX)).toBeLessThan(rainLevel(100, mirrorX));
    expect(rainLevel(mirrorX, mirrorX)).toBeCloseTo(0.25);
    // Al otro lado del espejo sigue lloviendo, poco.
    expect(rainLevel(1300, mirrorX)).toBeCloseTo(0.25);
  });
});
