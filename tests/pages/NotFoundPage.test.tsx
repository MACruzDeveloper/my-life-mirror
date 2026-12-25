// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter } from "react-router";
import { NotFoundPage } from "@pages/NotFoundPage";

describe("NotFoundPage (SEO: sin «soft 404»)", () => {
  it("dice que la página no existe, lleva a la portada y pide a los buscadores que no la indexen", () => {
    render(
      <MemoryRouter initialEntries={["/no-existe"]}>
        <NotFoundPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Esta página no existe" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir a la portada" })).toHaveAttribute("href", "/");
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  });
});
