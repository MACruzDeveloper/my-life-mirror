// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { useEffect } from "react";
import { Link, MemoryRouter, Route, Routes } from "react-router";
import { ProfileFrame } from "@modules/accounts/ui/ProfileFrame";
import { usePageFrame } from "@shared/ui/context/PageFrame";

let mounts = 0;

/** Como la primera entrevista: pide la pantalla entera. */
function FullScreenSection() {
  usePageFrame({ fullScreen: true, overlayHeader: true });
  useEffect(() => {
    mounts += 1;
  }, []);
  return <Link to="/perfil">Salir</Link>;
}

function renderFrame() {
  return render(
    <MemoryRouter initialEntries={["/perfil/entrevista"]}>
      <Routes>
        <Route path="/perfil" element={<ProfileFrame />}>
          <Route index element={<div>Contenido perfil</div>} />
          <Route path="entrevista" element={<FullScreenSection />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("ProfileFrame", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("una sección que pide la pantalla entera se queda sin el menú lateral; al salir de ella, vuelve", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ json: async () => ({ autenticado: false }) }));
    renderFrame();

    await screen.findByRole("link", { name: "Salir" });
    await waitFor(() => expect(screen.queryByRole("navigation", { name: "Menú de mi perfil" })).not.toBeInTheDocument());
    // Cambiar el marco no vuelve a montar la sección: la entrevista perdería el paso en el que va.
    expect(mounts).toBe(1);

    fireEvent.click(screen.getByRole("link", { name: "Salir" }));

    await waitFor(() => expect(screen.getByText("Contenido perfil")).toBeInTheDocument());
    expect(screen.getAllByRole("navigation", { name: "Menú de mi perfil" })[0]).toBeInTheDocument();
  });
});
