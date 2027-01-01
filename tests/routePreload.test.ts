// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { preloadRoute } from "../src/routePreload";

function requestedUrls(fetchMock: ReturnType<typeof vi.fn>): string[] {
  return fetchMock.mock.calls.map(([url]) => String(url));
}

describe("preloadRoute", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("con sesión, al apuntar a Resultados deja sus datos en la caché antes de entrar", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => [] });
    vi.stubGlobal("fetch", fetchMock);
    const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } });

    await preloadRoute("/perfil/resultados", client, true);

    expect(requestedUrls(fetchMock)).toEqual(expect.arrayContaining(["/api/assessments", "/api/recommendations"]));
    expect(client.getQueryData(["assessments", "latest"])).toEqual([]);
  });

  it("sin sesión, no pide datos de una pantalla privada; los comunes de Categorías, sí", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => [] });
    vi.stubGlobal("fetch", fetchMock);
    const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } });

    await preloadRoute("/inicio", client, false);
    expect(fetchMock).not.toHaveBeenCalled();

    await preloadRoute("/categorias", client, false);
    expect(requestedUrls(fetchMock)).toEqual(["/api/categories/translations"]);
  });
});
