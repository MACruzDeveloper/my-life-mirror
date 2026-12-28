// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import i18n from "@shared/ui/i18n";
import { LanguageSwitcher } from "@shared/ui/components/LanguageSwitcher";

describe("LanguageSwitcher (RNF-10)", () => {
  afterEach(async () => {
    await i18n.changeLanguage("es");
  });

  it("pulsar EN (que se llama «English» en cualquier idioma) pasa a inglés, también el atributo lang de la página; ES vuelve", async () => {
    render(<LanguageSwitcher />);

    const english = screen.getByRole("button", { name: "EN, English" });
    expect(english).toHaveAttribute("lang", "en");
    // El inglés se descarga al elegirlo: el idioma cambia cuando llega.
    fireEvent.click(english);
    await waitFor(() => expect(i18n.language).toBe("en"));
    expect(document.documentElement.lang).toBe("en");
    expect(screen.getByRole("button", { name: "EN, English" })).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: "ES, Español" }));
    await waitFor(() => expect(i18n.language).toBe("es"));
  });
});
