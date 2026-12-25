const KEY = "mlm-chunk-reload";
/** Si la recarga anterior fue hace menos de esto, el archivo falta de verdad: no se insiste. */
const MIN_INTERVAL_MS = 10_000;

interface Deps {
  storage: Pick<Storage, "getItem" | "setItem">;
  reload: () => void;
  now: () => number;
}

/**
 * Cada pantalla va en su propio archivo (App.tsx). Tras un despliegue, una pestaña abierta pide
 * archivos con nombres que ya no existen y Vite lanza `vite:preloadError`: se recarga una vez para
 * coger la versión nueva. Si vuelve a fallar enseguida, el error sigue su curso hasta
 * `AppErrorBoundary`, en vez de recargar en bucle.
 */
export function reloadOnStaleChunk(event: Pick<Event, "preventDefault">, { storage, reload, now }: Deps): void {
  const last = Number(storage.getItem(KEY) ?? 0);
  if (now() - last < MIN_INTERVAL_MS) return;
  storage.setItem(KEY, String(now()));
  event.preventDefault();
  reload();
}
