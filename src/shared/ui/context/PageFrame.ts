import { createContext, useContext, useEffect } from "react";

/** Cómo quiere verse una pantalla dentro de un marco con menú (Mi perfil). */
export interface PageFrame {
  /** Sin el menú lateral, las migas ni la caja: la pantalla ocupa todo el ancho. */
  fullScreen: boolean;
  /** La cabecera, transparente sobre la foto de un capítulo (ver `Header`). */
  overlayHeader: boolean;
}

export const DEFAULT_PAGE_FRAME: PageFrame = { fullScreen: false, overlayHeader: false };

/** Lo pone el marco (`ProfileFrame`); fuera de él, `null` y `usePageFrame` no hace nada. */
export const PageFrameContext = createContext<((frame: PageFrame) => void) | null>(null);

/** Pedirle al marco cómo verse mientras la pantalla está montada; al salir, vuelve el de siempre. */
export function usePageFrame({ fullScreen, overlayHeader }: PageFrame) {
  const setFrame = useContext(PageFrameContext);
  useEffect(() => {
    if (!setFrame) return;
    setFrame({ fullScreen, overlayHeader });
    return () => setFrame(DEFAULT_PAGE_FRAME);
  }, [setFrame, fullScreen, overlayHeader]);
}
