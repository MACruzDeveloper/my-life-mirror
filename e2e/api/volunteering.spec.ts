import { expect, test } from "@playwright/test";
import { AccountPages } from "./pages/AccountPages";
import { newUser } from "./pages/users";

// RF-49 (Voluntariado): "Cómo quieres ayudar" se guarda (migración 0052) y ordena la página.
test("Voluntariado: animales y «Con dinero» siguen tras recargar; las ideas empiezan por animales y donar sube arriba", async ({ page }) => {
  await new AccountPages(page).register(newUser());
  await page.goto("/categorias/voluntariado");
  const helping = page.getByRole("region", { name: "Cómo quieres ayudar" });
  const isSaved = (fragment: string) => page.waitForResponse((response) => response.url().endsWith("/api/agenda/volunteering") && response.request().method() === "POST" && response.request().postData()?.includes(fragment) === true);

  let saved = isSaved('"animals"');
  await helping.getByRole("button", { name: "Animales" }).click();
  expect((await saved).ok()).toBe(true);
  saved = isSaved('"money"');
  await helping.getByRole("button", { name: "Con dinero" }).click();
  expect((await saved).ok()).toBe(true);

  await page.reload();
  for (const name of ["Animales", "Con dinero"]) await expect(helping.getByRole("button", { name })).toHaveAttribute("aria-pressed", "true");
  const ideas = page.getByRole("region", { name: "Ideas para ayudar" });
  await expect(ideas.getByRole("listitem").first()).toHaveAccessibleName("Pasear perros de una protectora");

  // Con dinero, «Cómo elegir una ONG» va antes que las ideas.
  const charity = page.getByRole("region", { name: "Cómo elegir una ONG" });
  expect((await charity.boundingBox())!.y).toBeLessThan((await ideas.boundingBox())!.y);
});
