import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useOptionalSession } from "@shared/ui/context/SessionContext";
import { preloadMainScreens, preloadRoute } from "./routePreload";

/** Cuando el navegador queda libre (Safari no tiene `requestIdleCallback`: un momento después). */
function whenIdle(task: () => void): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(task, { timeout: 3000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(task, 1500);
  return () => window.clearTimeout(id);
}

/** Lo que dice que alguien va a entrar en un enlace: el puntero encima, el dedo o el foco del teclado. */
const INTENT_EVENTS = ["pointerover", "touchstart", "focusin"] as const;

/**
 * Sin saltos al cambiar de pantalla (07_UI.md, apartado 8): con la sesión ya conocida, descarga el código
 * de las pantallas principales en cuanto el navegador queda libre, y al apuntar a un enlace de la app
 * precarga esa pantalla y sus datos. Un solo escuchador para toda la página: ningún enlace tiene que saberlo.
 */
export function RoutePreloader() {
  const session = useOptionalSession();
  const client = useQueryClient();
  const known = session !== undefined && !session.loading;
  const signedIn = session?.authenticated === true;

  useEffect(() => {
    if (!known) return;
    const cancelIdle = whenIdle(() => void preloadMainScreens(signedIn));
    function onIntent(event: Event) {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (link instanceof HTMLAnchorElement && link.origin === window.location.origin) void preloadRoute(link.pathname, client, signedIn);
    }
    for (const type of INTENT_EVENTS) document.addEventListener(type, onIntent, { passive: true });
    return () => {
      cancelIdle();
      for (const type of INTENT_EVENTS) document.removeEventListener(type, onIntent);
    };
  }, [known, signedIn, client]);

  return null;
}
