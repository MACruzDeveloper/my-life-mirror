/** Lo que dura el resaltado; igual que la animación `mlm-reveal` de skin.css. */
const REVEAL_MS = 1600;

/**
 * RF-49: baja hasta un bloque y lo resalta un momento con el color de acento,
 * para que la vista encuentre dónde ha cambiado algo. Con "reducir movimiento"
 * en el sistema, salta sin desplazamiento suave y sin animación (la quita skin.css).
 * `id` puede ser el del bloque o el de algo que lo envuelve: se resalta su `section`.
 */
export function revealSection(id: string, accent: string) {
  const anchor = document.getElementById(id);
  if (!anchor) return;
  const section: HTMLElement = anchor.tagName === "SECTION" ? anchor : (anchor.querySelector("section") ?? anchor);
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  anchor.scrollIntoView?.({ behavior: reduced ? "auto" : "smooth", block: "start" });
  section.style.setProperty("--mlm-accent", accent);
  // Quitar y volver a poner la clase reinicia la animación si se pulsa dos veces seguidas.
  section.classList.remove("mlm-reveal");
  void section.offsetWidth;
  section.classList.add("mlm-reveal");
  window.setTimeout(() => section.classList.remove("mlm-reveal"), REVEAL_MS);
}
