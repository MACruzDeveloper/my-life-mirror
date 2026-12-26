// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter } from "react-router";
import { AboutPage } from "@pages/AboutPage";
import { AUTHOR, SITE_URL } from "@shared/ui/seo";

describe("AboutPage (GEO: quién hace la app y cómo se revisa)", () => {
  it("dice quién la hace, enlaza su perfil, recuerda que no sustituye a un profesional y da la fecha de revisión", () => {
    render(
      <MemoryRouter>
        <AboutPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Sobre el proyecto" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: `Perfil de ${AUTHOR.name} en GitHub (se abre en una pestaña nueva)` })).toHaveAttribute("href", AUTHOR.url);
    expect(screen.getByRole("link", { name: "Ayuda" })).toHaveAttribute("href", "/ayuda");
    expect(screen.getByText(/Última revisión del contenido: 25 de diciembre de 2026/)).toBeInTheDocument();
    expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute("href", `${SITE_URL}/sobre-el-proyecto`);
  });
});
