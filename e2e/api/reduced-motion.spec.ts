import { expect, test } from "@playwright/test";
import { findMovingElements } from "../support/motion";
import { AccountPages } from "./pages/AccountPages";
import { newUser } from "./pages/users";

// Plan de la portada, fase 3 (animations.md, 2.2 y 2.5): con «reducir movimiento», nada se anima,
// ni lo de MUI (fundidos, despliegues, la onda de los botones) ni las transiciones propias.
test.describe("«Reducir movimiento» en toda la app", () => {
  test.use({ reducedMotion: "reduce" });

  test("ninguna pantalla principal tiene transiciones ni animaciones", async ({ page }) => {
    await new AccountPages(page).register(newUser());
    for (const path of ["/inicio", "/categorias", "/categorias/vidaSocial", "/perfil", "/perfil/entrevista"]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
      // La cabecera se compacta al bajar: también eso, sin transición.
      await page.mouse.wheel(0, 800);
      await page.waitForTimeout(300);
      expect(await findMovingElements(page), path).toEqual([]);
    }
  });
});
