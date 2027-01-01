import { prefersReducedMotion } from "@shared/ui/motion";

/** Las tres secciones de la primera entrevista, una debajo de otra (UX-07): Inicio baja a la primera. */
export const FIRST_INTERVIEW_SECTIONS = { intro: "entrevista-paso-1", categories: "entrevista-paso-2", questions: "entrevista-paso-3" } as const;

/** Baja hasta una sección: suave, o de golpe si se prefiere menos movimiento. */
export function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView?.({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
}
