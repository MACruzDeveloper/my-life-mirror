// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter, Route, Routes } from "react-router";
import { AboutPage } from "@pages/AboutPage";
import { AUTHOR, SITE_URL } from "@shared/ui/seo";

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/como-funciona" element={<AboutPage />} />
        <Route path="/sobre-el-proyecto" element={<AboutPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("AboutPage: «Cómo funciona» y «Sobre el proyecto», en pestañas", () => {
  it("cada pestaña tiene su dirección: se entra por /como-funciona y se cambia a «Sobre el proyecto»", () => {
    renderAt("/como-funciona");

    expect(screen.getByRole("heading", { level: 1, name: "Acerca de MyLifeMirror" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Cómo funciona" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("heading", { level: 2, name: "Preguntas frecuentes" })).toBeInTheDocument();
    expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute("href", `${SITE_URL}/como-funciona`);

    fireEvent.click(screen.getByRole("tab", { name: "Sobre el proyecto" }));

    expect(screen.getByRole("tab", { name: "Sobre el proyecto" })).toHaveAttribute("aria-selected", "true");
    expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute("href", `${SITE_URL}/sobre-el-proyecto`);
  });

  it("GEO: «Sobre el proyecto» dice quién la hace, enlaza su perfil, recuerda que no sustituye a un profesional y da la fecha de revisión", () => {
    renderAt("/sobre-el-proyecto");

    expect(screen.getByRole("link", { name: `Perfil de ${AUTHOR.name} en GitHub (se abre en una pestaña nueva)` })).toHaveAttribute("href", AUTHOR.url);
    expect(screen.getByRole("link", { name: "Ayuda" })).toHaveAttribute("href", "/ayuda");
    expect(screen.getByText(/Última revisión del contenido: 25 de diciembre de 2026/)).toBeInTheDocument();
  });
});
