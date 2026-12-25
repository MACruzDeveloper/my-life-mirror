// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter, Route, Routes } from "react-router";
import { CategoryPageRoute } from "@modules/categories/ui/routes";
import { SessionProvider } from "@shared/ui/context/SessionContext";
import { withClient } from "../../../helpers/queryClient";

/** Lo único que puede pedir la página sin sesión: la sesión y el contenido común (UX-15). */
const PUBLIC_ENDPOINTS = ["/api/accounts/session", "/api/categories/translations", "/api/categories/landing", "/api/categories/videos"];

function stubServer() {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    const body = url.startsWith("/api/accounts/session")
      ? { autenticado: false }
      : url.startsWith("/api/categories/translations")
        ? [{ catalogId: "k-sal", key: "salud", translations: { es: { name: "Salud", description: "Cómo te encuentras." } } }]
        : url.startsWith("/api/categories/landing")
          ? { categoryKey: "salud", phrases: {} }
          : [];
    return { ok: true, status: 200, json: async () => body } as Response;
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("UX-15: la página de una categoría sin sesión", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("en la misma dirección, enseña lo común e invita a crear la cuenta, sin pedir nada de una persona", async () => {
    const fetchMock = stubServer();
    render(
      withClient(
        <MemoryRouter initialEntries={["/categorias/salud"]}>
          <SessionProvider>
            <Routes>
              <Route path="/categorias/:key" element={<CategoryPageRoute />} />
            </Routes>
          </SessionProvider>
        </MemoryRouter>,
      ),
    );

    expect(await screen.findByRole("heading", { level: 1, name: "Salud" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Qué puedes hacer aquí" })).toBeInTheDocument();
    expect(screen.getByText("Elegir los hábitos que quieres cambiar y llevar la cuenta de los días.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Empieza cuando quieras" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Crear cuenta" }).length).toBeGreaterThan(0);
    // SEO: su título, su descripción y su dirección canónica.
    expect(document.title).toBe("Salud · MyLifeMirror");
    expect(document.head.querySelector('meta[name="description"]')).toHaveAttribute("content", "Cómo te encuentras.");
    expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute("href", "https://my-life-mirror.vercel.app/categorias/salud");
    // Nada de la página con sesión: ni la nota ni las experiencias.
    expect(screen.queryByText("Tus experiencias")).not.toBeInTheDocument();

    const requested = fetchMock.mock.calls.map(([input]) => String(input).split("?")[0]);
    expect(requested.length).toBeGreaterThan(0);
    for (const url of requested) expect(PUBLIC_ENDPOINTS).toContain(url);
  });
});
