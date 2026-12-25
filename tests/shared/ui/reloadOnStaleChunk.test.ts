import { describe, expect, it, vi } from "vitest";
import { reloadOnStaleChunk } from "@shared/ui/reloadOnStaleChunk";

// Tras un despliegue, una pestaña abierta pide archivos de pantallas que ya no existen:
// se recarga una vez para coger la versión nueva, pero nunca en bucle si el archivo falta de verdad.
function setup(now: number, lastReload?: string) {
  const store = new Map<string, string>(lastReload ? [["mlm-chunk-reload", lastReload]] : []);
  const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
  const reload = vi.fn();
  const event = { preventDefault: vi.fn() };
  reloadOnStaleChunk(event, { storage, reload, now: () => now });
  return { reload, event, store };
}

describe("reloadOnStaleChunk", () => {
  it("recarga la página la primera vez y no deja pasar el error", () => {
    const { reload, event, store } = setup(100_000);
    expect(reload).toHaveBeenCalledOnce();
    expect(event.preventDefault).toHaveBeenCalledOnce();
    expect(store.get("mlm-chunk-reload")).toBe("100000");
  });

  it("no vuelve a recargar si acaba de hacerlo: deja que se vea el aviso de error", () => {
    const { reload, event } = setup(105_000, "100000");
    expect(reload).not.toHaveBeenCalled();
    expect(event.preventDefault).not.toHaveBeenCalled();
  });

  it("recarga otra vez si la anterior fue hace rato (otro despliegue)", () => {
    const { reload } = setup(200_000, "100000");
    expect(reload).toHaveBeenCalledOnce();
  });
});
