/**
 * Para las transiciones escritas a mano en un `sx` (las de MUI las quita el tema, `motion.reducedMotion`):
 * `sx={{ transition: "…", ...NO_TRANSITION_IF_REDUCED }}`.
 */
export const NO_TRANSITION_IF_REDUCED = { "@media (prefers-reduced-motion: reduce)": { transition: "none" } } as const;

/** `true` si la persona pide menos movimiento: entonces, sin desplazamientos suaves ni animaciones. */
export function prefersReducedMotion(): boolean {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}
