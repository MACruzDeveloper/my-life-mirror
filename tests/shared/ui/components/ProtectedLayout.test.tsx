// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { lazy, Suspense } from "react";
import { Link, MemoryRouter, Route, Routes } from "react-router";
import { PageLoader } from "@shared/ui/components/PageLoader";
import { ProtectedLayout } from "@shared/ui/components/ProtectedLayout";
import { SessionProvider, useSession } from "@shared/ui/context/SessionContext";

function OtherFrame({ children }: { children: React.ReactNode }) {
  return <ProtectedLayout wide>{children}</ProtectedLayout>;
}

describe("ProtectedLayout", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("al cambiar de página, la anterior se queda a la vista hasta que llega la nueva, sin indicador de carga", async () => {
    let arrive: (module: { default: () => React.JSX.Element }) => void = () => {};
    const NextPage = lazy(() => new Promise<{ default: () => React.JSX.Element }>((resolve) => (arrive = resolve)));
    // Como App.tsx: una sola espera, encima de todas las rutas.
    render(
      <MemoryRouter initialEntries={["/a"]}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/a" element={<ProtectedLayout><Link to="/b">Ir a la siguiente</Link></ProtectedLayout>} />
            {/* Otro marco alrededor, como de /inicio (HomeFrame) a /perfil (ProfileFrame): la cabecera se monta de nuevo. */}
            <Route path="/b" element={<OtherFrame><NextPage /></OtherFrame>} />
          </Routes>
        </Suspense>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("link", { name: "Ir a la siguiente" }));

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir a la siguiente" })).toBeInTheDocument();

    arrive({ default: () => <p>Página nueva</p> });
    expect(await screen.findByText("Página nueva")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("muestra el Header, las migas de pan (si se pasan) y el contenido", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ json: async () => ({ autenticado: true, email: "ana@ejemplo.com" }) }),
    );

    render(
      <MemoryRouter>
        <SessionProvider>
          <ProtectedLayout breadcrumbs={[{ label: "Inicio", path: "/inicio" }, { label: "Perfil" }]}>
            <div>Contenido de la página</div>
          </ProtectedLayout>
        </SessionProvider>
      </MemoryRouter>,
    );

    await waitFor(() => expect(screen.getByText("ana@ejemplo.com")).toBeInTheDocument());
    expect(screen.getByText("MyLifeMirror")).toBeInTheDocument();
    const breadcrumbs = screen.getByRole("navigation", { name: "breadcrumb" });
    expect(within(breadcrumbs).getByRole("link", { name: "Inicio" })).toHaveAttribute("href", "/inicio");
    expect(within(breadcrumbs).getByText("Perfil")).toBeInTheDocument();
    expect(screen.getByText("Contenido de la página")).toBeInTheDocument();
    // RF-30: al pie de toda pantalla protegida, igual para todo el mundo.
    expect(within(screen.getByRole("contentinfo")).getByRole("link", { name: "¿Necesitas ayuda ahora?" })).toHaveAttribute("href", "/ayuda");
  });

  it("muestra el nombre en vez del email cuando el perfil ya lo tiene (/api/sesion)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ json: async () => ({ autenticado: true, email: "ana@ejemplo.com", name: "Ana" }) }),
    );

    render(
      <MemoryRouter>
        <SessionProvider>
          <ProtectedLayout>
            <div>Contenido</div>
          </ProtectedLayout>
        </SessionProvider>
      </MemoryRouter>,
    );

    await waitFor(() => expect(screen.getByText("Ana")).toBeInTheDocument());
    expect(screen.queryByText("ana@ejemplo.com")).not.toBeInTheDocument();
  });

  it("cerrar sesión llama a /api/logout y vuelve a la portada (no al inicio de sesión)", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ json: async () => ({ autenticado: true, email: "ana@ejemplo.com" }) })
      .mockResolvedValueOnce({ json: async () => ({ ok: true }) });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter initialEntries={["/inicio"]}>
        <Routes>
          <Route
            path="/inicio"
            element={
              <SessionProvider>
                <ProtectedLayout>
                  <div>Contenido</div>
                </ProtectedLayout>
              </SessionProvider>
            }
          />
          <Route path="/" element={<div>La portada</div>} />
          <Route path="/login" element={<div>Pantalla de login</div>} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => expect(screen.getByText("ana@ejemplo.com")).toBeInTheDocument());
    // Cerrar sesión está en el menú de la cuenta (el nombre de la cabecera).
    fireEvent.click(screen.getByRole("button", { name: /ana@ejemplo\.com/ }));
    fireEvent.click(screen.getByRole("menuitem", { name: /cerrar sesión/i }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith("/api/accounts/logout", { method: "POST" }));
    await waitFor(() => expect(screen.getByText("La portada")).toBeInTheDocument());
    expect(screen.queryByText("Pantalla de login")).not.toBeInTheDocument();
  });

  it("refresh() del contexto actualiza lo que muestra el Header sin desmontar la página", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ json: async () => ({ autenticado: true, email: "ana@ejemplo.com" }) })
      .mockResolvedValueOnce({ json: async () => ({ autenticado: true, email: "ana@ejemplo.com", name: "Ana" }) });
    vi.stubGlobal("fetch", fetchMock);

    function ContentWithRefreshButton() {
      const { refresh } = useSession();
      return (
        <button type="button" onClick={refresh}>
          refrescar
        </button>
      );
    }

    render(
      <MemoryRouter>
        <SessionProvider>
          <ProtectedLayout>
            <ContentWithRefreshButton />
          </ProtectedLayout>
        </SessionProvider>
      </MemoryRouter>,
    );

    await waitFor(() => expect(screen.getByText("ana@ejemplo.com")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "refrescar" }));

    await waitFor(() => expect(screen.getByText("Ana")).toBeInTheDocument());
    expect(screen.queryByText("ana@ejemplo.com")).not.toBeInTheDocument();
  });
});
