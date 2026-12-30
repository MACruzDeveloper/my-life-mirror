import { useEffect, useRef } from "react";
import Box from "@mui/material/Box";
import { createMirrorScene, type MirrorSceneHandle } from "./mirrorScene";

/**
 * El lienzo de la escena del espejo (plan de la portada, fase 6), entre la imagen y el degradado de
 * `FixedBackdrop`. Se importa con `lazy()`: Three.js solo lo descarga quien lo va a ver
 * (`useMirrorAllowed`). React solo monta el contenedor; la escena crea su propio lienzo y lo quita al
 * desmontarse, así que montarla dos veces (StrictMode) no reutiliza un contexto ya liberado.
 */
export function MirrorCanvas({ image }: { image: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let handle: MirrorSceneHandle | undefined;
    let cancelled = false;
    createMirrorScene(container, image)
      .then((scene) => {
        if (cancelled) scene.dispose();
        else handle = scene;
      })
      // Sin WebGL o sin la imagen, se queda la foto: no es un error que deba ver nadie.
      .catch(() => undefined);
    return () => {
      cancelled = true;
      handle?.dispose();
    };
  }, [image]);

  return <Box ref={containerRef} aria-hidden sx={{ position: "absolute", inset: 0 }} />;
}
