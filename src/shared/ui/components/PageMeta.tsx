import { useEffect } from "react";
import { SITE_URL } from "../seo";

interface PageMetaProps {
  /** El nombre de la página: la pestaña dice «<título> · MyLifeMirror». */
  title?: string;
  /** El título entero, sin añadir la marca (la portada, que ya la lleva). */
  fullTitle?: string;
  /** Para el resultado de búsqueda: una o dos frases, unos 150 caracteres. */
  description?: string;
  /** La dirección canónica (sin el dominio). Sin ella, ninguna. */
  path?: string;
  /** Que no se indexe (la página «no encontrada»). */
  noindex?: boolean;
}

/** Busca la etiqueta en el `<head>` o la crea; devuelve también si existía, para dejarla como estaba al salir. */
function headTag<T extends HTMLElement>(selector: string, create: () => T): { element: T; existed: boolean } {
  const found = document.head.querySelector<T>(selector);
  if (found) return { element: found, existed: true };
  const element = create();
  document.head.appendChild(element);
  return { element, existed: false };
}

function meta(name: string) {
  return headTag(`meta[name="${name}"]`, () => Object.assign(document.createElement("meta"), { name }));
}

/**
 * SEO de una página pública: título de la pestaña, descripción, dirección canónica y, si
 * hace falta, `noindex`. Cambia las etiquetas de `index.html` en lugar de añadir otras
 * (con las de React 19 habría dos descripciones), y al salir las deja como estaban. Las
 * vistas previas al compartir no ejecutan JavaScript: usan el HTML prerenderizado de cada
 * página pública (`scripts/prerender.mjs`).
 */
export function PageMeta({ title, fullTitle, description, path, noindex = false }: PageMetaProps) {
  useEffect(() => {
    const previousTitle = document.title;
    const nextTitle = fullTitle ?? (title ? `${title} · MyLifeMirror` : undefined);
    if (nextTitle) document.title = nextTitle;

    const undo: (() => void)[] = [];
    const set = (tag: { element: HTMLElement; existed: boolean }, attribute: string, value: string) => {
      const previous = tag.element.getAttribute(attribute);
      tag.element.setAttribute(attribute, value);
      undo.push(() => (tag.existed && previous !== null ? tag.element.setAttribute(attribute, previous) : tag.element.remove()));
    };
    if (description) set(meta("description"), "content", description);
    if (noindex) set(meta("robots"), "content", "noindex");
    // La canónica se quita siempre al salir: la del HTML prerenderizado solo vale para esa página.
    if (path) {
      const canonical = headTag('link[rel="canonical"]', () => Object.assign(document.createElement("link"), { rel: "canonical" })).element;
      canonical.setAttribute("href", `${SITE_URL}${path}`);
      undo.push(() => canonical.remove());
    }

    return () => {
      if (nextTitle) document.title = previousTitle;
      undo.reverse().forEach((restore) => restore());
    };
  }, [title, fullTitle, description, path, noindex]);

  return null;
}
