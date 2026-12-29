import { useEffect, useState } from "react";
import { canShowMirror, type MirrorEnvironment } from "./mirrorGeometry";

/**
 * Si se carga la escena del espejo (plan de la portada, fase 6). Nunca para pintar la portada: espera
 * al evento `load` y al primer movimiento del ratón, y luego a que el navegador esté libre. Su primera
 * ejecución bloquea entre 120 y 170 ms (medido con la CPU 4× más lenta): así no coincide con la carga, y
 * una visita sin ratón (Lighthouse) no la pide. Solo si `canShowMirror` lo permite (escritorio, ratón,
 * sin «reducir movimiento» ni ahorro de datos, con WebGL2).
 */
export function useMirrorAllowed(): boolean {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (!canShowMirror(readEnvironment())) return;
    let cancelled = false;
    let idleId: number | undefined;
    let timer: number | undefined;
    const allow = () => {
      if (!cancelled) setAllowed(true);
    };
    const whenIdle = () => {
      if (typeof window.requestIdleCallback === "function") idleId = window.requestIdleCallback(allow, { timeout: 2000 });
      else timer = window.setTimeout(allow, 200);
    };
    const waitForPointer = () => window.addEventListener("pointermove", whenIdle, { once: true, passive: true });
    if (document.readyState === "complete") waitForPointer();
    else window.addEventListener("load", waitForPointer, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", waitForPointer);
      window.removeEventListener("pointermove", whenIdle);
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  return allowed;
}

function readEnvironment(): MirrorEnvironment {
  const matches = (query: string) => window.matchMedia?.(query).matches ?? false;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return {
    width: window.innerWidth,
    finePointer: matches("(pointer: fine)"),
    reducedMotion: matches("(prefers-reduced-motion: reduce)"),
    saveData: connection?.saveData === true,
    // Sin crear un contexto para comprobarlo (cada uno ocupa memoria de la GPU): si existe el tipo pero
    // el navegador no lo da, la escena falla al arrancar y se queda la foto.
    webgl2: typeof WebGL2RenderingContext !== "undefined",
  };
}
