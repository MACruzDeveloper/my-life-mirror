// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { BreathingCircle } from "@modules/categories/ui/landing/BreathingCircle";

// animations.md, 3.1: el círculo dice cuándo coger aire y cuándo soltarlo (también con «reducir movimiento»,
// cuando el círculo no se mueve). Los avisos cambian cada pocos segundos: el lector de pantalla no los lee,
// para no repetirlos; la instrucción fija de cada página explica el ritmo.
describe("BreathingCircle", () => {
  it("guía con «Coge aire» y «Suelta», ocultos al lector de pantalla", () => {
    render(<BreathingCircle paused={false}>1:00</BreathingCircle>);

    for (const cue of ["Coge aire", "Suelta"]) {
      const element = screen.getByText(cue);
      expect(element.closest("[aria-hidden='true']")).not.toBeNull();
    }
    expect(screen.getByText("1:00")).toBeVisible();
  });
});
