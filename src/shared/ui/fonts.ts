/**
 * La fuente de la app: Titillium Web (elegida por el autor, 25 dic. 2026, frente a
 * Jost), alojada en el proyecto con Fontsource. Sin CDN: la CSP solo admite
 * fuentes propias y no hay petición a terceros. Se cargan solo los pesos que se
 * usan (300, 400, 600, 700; en `main.tsx`), y el navegador baja solo el subconjunto
 * latino. Comparativa en docs/design-review.md, «Tipografía».
 */
const FAMILY = '"Titillium Web", "Titillium Web Fallback", system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';

export const FONT = {
  family: FAMILY,
  // No tiene 500, y MUI lo usa en botones, pestañas y subtítulos: sin esto caerían a 400, como el texto.
  // `light`: los enlaces de la cabecera (el actual, en `regular`).
  weights: { light: 300, regular: 400, medium: 600, bold: 700 },
  // Estrecha: un punto más que el 16 px de MUI y algo de aire entre letras.
  body: { fontSize: "1.0625rem", letterSpacing: "0.01em" },
} as const;

/** El texto de las ideas, con voz propia. */
export const FONT_QUOTE = 'Georgia, Cambria, "Times New Roman", serif';
