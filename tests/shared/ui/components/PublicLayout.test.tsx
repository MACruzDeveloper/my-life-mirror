// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter } from "react-router";
import i18n from "@shared/ui/i18n";
import { PublicLayout } from "@shared/ui/components/PublicLayout";

function renderPublic() {
  return render(
    <MemoryRouter initialEntries={["/login"]}>
      <PublicLayout>
        <p>Un formulario</p>
      </PublicLayout>
    </MemoryRouter>,
  );
}

describe("PublicLayout (páginas de cuenta sin sesión)", () => {
  afterEach(async () => {
    await i18n.changeLanguage("es");
  });

  it("UX-15: la cabecera pública, con el idioma, y al pie el enlace a las líneas de ayuda (RF-30)", () => {
    renderPublic();

    expect(screen.getByText("Un formulario")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Crear cuenta" })).toHaveAttribute("href", "/registro");
    expect(screen.getByRole("link", { name: "¿Necesitas ayuda ahora?" })).toHaveAttribute("href", "/ayuda");
  });

  it("se puede pasar a inglés antes de tener cuenta (RNF-10)", async () => {
    renderPublic();

    fireEvent.click(screen.getByRole("button", { name: "EN, English" }));

    expect(await screen.findByRole("link", { name: /create account/i })).toBeInTheDocument();
  });
});
