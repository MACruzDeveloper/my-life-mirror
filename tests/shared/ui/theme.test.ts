import { describe, expect, it } from "vitest";
import { ACCENT, ACCENT_SCALE, ACCENT_TEXT, CHART_ACCENT, PALE_TINT, PALETTE, SEMANTIC, headerTheme, theme } from "@shared/ui/theme";

/** Contraste WCAG entre dos colores "#RRGGBB". */
function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe("paleta de la app (Black Mirror, 14 oct.)", () => {
  it("el texto se lee sobre los fondos claros (AA, 4,5:1), también el secundario", () => {
    for (const background of [PALETTE.antiFlash, "#FFFFFF"]) {
      expect(contrast(theme.palette.text.primary, background)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(theme.palette.text.secondary, background)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("el botón principal se lee: negro azulado con texto claro", () => {
    expect(contrast(theme.palette.primary.main, theme.palette.primary.contrastText)).toBeGreaterThanOrEqual(4.5);
  });

  it("la línea de los gráficos es un color vivo, distinto del de marca, que se distingue sobre la tarjeta blanca (3:1)", () => {
    expect(CHART_ACCENT).not.toBe(PALETTE.richBlack);
    expect(contrast(CHART_ACCENT, "#FFFFFF")).toBeGreaterThanOrEqual(3);
    expect(contrast(CHART_ACCENT, PALETTE.antiFlash)).toBeGreaterThanOrEqual(3);
  });

  it("el acento con texto blanco encima (botones de acción) llega a AA (4,5:1)", () => {
    expect(contrast(ACCENT, "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    expect(theme.palette.secondary.main).toBe(ACCENT);
  });
});

// Revisión de diseño (24 dic.): el acento tal cual se queda en 4,1:1 sobre el fondo de página.
describe("escala del acento y colores con significado", () => {
  it("el acento sigue siendo el tono 600 de su escala", () => {
    expect(ACCENT_SCALE[600]).toBe(ACCENT);
  });

  it("el acento como texto o contorno (enlaces, botones de contorno) se lee sobre los fondos claros", () => {
    for (const background of [PALETTE.antiFlash, "#FFFFFF", PALE_TINT]) expect(contrast(ACCENT_TEXT, background)).toBeGreaterThanOrEqual(4.5);
    expect(theme.palette.accent.text).toBe(ACCENT_TEXT);
  });

  it("el texto del amarillo de las ideas y del ámbar de «sin guardar» se lee sobre su fondo", () => {
    expect(contrast(SEMANTIC.idea.text, SEMANTIC.idea.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(SEMANTIC.idea.text, SEMANTIC.idea.bgSoft)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(SEMANTIC.unsaved.text, SEMANTIC.unsaved.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(SEMANTIC.unsaved.text, "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
  });
});

// RNF de accesibilidad: en MUI 9 el valor por defecto es "never", y fundidos, despliegues y la onda
// de los botones se animaban aunque la persona pidiera menos movimiento.
describe("«reducir movimiento» (animations.md, 2.2)", () => {
  it("los dos temas siguen la preferencia del sistema", () => {
    expect(theme.motion.reducedMotion).toBe("system");
    expect(headerTheme.motion.reducedMotion).toBe("system");
  });
});
