// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router";
import { ScrollToTopOnNavigate } from "@shared/ui/components/ScrollToTopOnNavigate";

/** Botones que navegan como lo haría la app: a otra página, atrás, o de pestaña en Mi perfil. */
function Controls() {
  const navigate = useNavigate();
  return (
    <>
      {["/categorias", "/perfil/entrevista", "/perfil/resultados"].map((path) => (
        <button key={path} onClick={() => navigate(path)}>
          {path}
        </button>
      ))}
      <button onClick={() => navigate(-1)}>atrás</button>
    </>
  );
}

describe("ScrollToTopOnNavigate (2.3: las páginas se abren arriba)", () => {
  afterEach(() => vi.restoreAllMocks());

  it("sube al ir a otra página; no al volver atrás ni al cambiar de pestaña dentro de Mi perfil", () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    render(
      <MemoryRouter initialEntries={["/inicio"]}>
        <ScrollToTopOnNavigate />
        <Controls />
      </MemoryRouter>,
    );
    scrollTo.mockClear();

    fireEvent.click(screen.getByText("/categorias"));
    expect(scrollTo).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText("atrás"));
    expect(scrollTo).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText("/perfil/entrevista"));
    fireEvent.click(screen.getByText("/perfil/resultados"));
    expect(scrollTo).toHaveBeenCalledTimes(2);
  });
});
