import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router";

/** Secciones con pestañas en la ruta: cambiar de pestaña no es cambiar de página. */
const TABBED_SECTIONS = ["/perfil"];

const sectionOf = (pathname: string) => TABBED_SECTIONS.find((section) => pathname === section || pathname.startsWith(`${section}/`));

/**
 * Animaciones, 2.3: cada página se abre arriba, no a la altura de la anterior.
 * Al volver atrás (POP) el navegador recupera la posición donde se estaba, y
 * cambiar de pestaña dentro de Mi perfil no mueve la página.
 */
export function ScrollToTopOnNavigate() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const previous = useRef(pathname);

  useLayoutEffect(() => {
    const before = previous.current;
    previous.current = pathname;
    if (before === pathname || navigationType === "POP") return;
    const section = sectionOf(pathname);
    if (section && section === sectionOf(before)) return;
    window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return null;
}
