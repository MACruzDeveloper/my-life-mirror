import { expect, test, type Page } from "@playwright/test";
import { AccountPages } from "./pages/AccountPages";
import { newUser } from "./pages/users";

/** Elementos con una transición o una animación de duración mayor que 0 (descripción corta de cada uno). */
// Se pasa como texto (como en los demás E2E): el tsconfig de e2e/ no lleva los tipos del navegador.
const FIND_MOVING_ELEMENTS = `(() => {
  const seconds = (value) => Math.max(...value.split(",").map((part) => parseFloat(part) || 0));
  const moving = [];
  for (const element of document.querySelectorAll("*")) {
    const style = getComputedStyle(element);
    const transition = style.transitionProperty !== "none" && seconds(style.transitionDuration) > 0;
    // mui-auto-fill*: animación vacía con la que MUI detecta el autorrelleno del navegador; no se ve.
    const animation = !/^(none|mui-auto-fill)/.test(style.animationName) && seconds(style.animationDuration) > 0;
    if (transition || animation) {
      const name = element.tagName.toLowerCase() + "." + [...element.classList].slice(0, 3).join(".");
      moving.push(name + " " + (transition ? "transition: " + style.transitionProperty + " " + style.transitionDuration : "animation: " + style.animationName));
    }
  }
  return [...new Set(moving)];
})()`;

/** Elementos con una transición o una animación de duración mayor que 0 (descripción corta de cada uno). */
function findMovingElements(page: Page): Promise<string[]> {
  return page.evaluate(FIND_MOVING_ELEMENTS);
}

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
