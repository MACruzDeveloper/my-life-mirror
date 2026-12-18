import { expect, test } from "@playwright/test";
import { AccountPages } from "./pages/AccountPages";
import { newUser } from "./pages/users";

// RF-49 (Familia): "Tu familia" se guarda (migración 0049); los planes compartidos llevan la misma marca en todas sus páginas.
test("Familia: hijos de 4 a 12 y perro siguen tras recargar; la sala de escape marcada aquí sale marcada en Vida social", async ({ page }) => {
  await new AccountPages(page).register(newUser());
  await page.goto("/categorias/familia");
  const family = page.getByRole("region", { name: "Tu familia" });
  const isSaved = (fragment: string) => page.waitForResponse((response) => response.url().endsWith("/api/agenda/family") && response.request().method() === "POST" && response.request().postData()?.includes(fragment) === true);

  let saved = isSaved('"children":"yes"');
  await family.getByRole("button", { name: "Sí" }).click();
  expect((await saved).ok()).toBe(true);
  saved = isSaved('"child"');
  await family.getByRole("button", { name: "De 4 a 12" }).click();
  expect((await saved).ok()).toBe(true);
  saved = isSaved('"dog"');
  await family.getByRole("button", { name: "Perro" }).click();
  expect((await saved).ok()).toBe(true);

  await page.reload();
  for (const name of ["Sí", "De 4 a 12", "Perro"]) await expect(family.getByRole("button", { name })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("region", { name: "Familias de muchas formas" }).getByRole("link", { name: /ANAR/ })).toHaveAttribute("href", "tel:900202010");

  const plans = page.getByRole("region", { name: "Planes en familia" });
  await plans.getByRole("button", { name: /Ver todos/ }).click();
  const escape = plans.getByRole("listitem", { name: "Sala de escape" });
  const wished = page.waitForResponse((response) => response.url().endsWith("/api/agenda/adventure") && response.request().method() === "POST");
  await escape.getByRole("button", { name: "Quiero probarlo" }).click();
  expect((await wished).ok()).toBe(true);

  await page.goto("/categorias/vidaSocial");
  const hobbies = page.getByRole("region", { name: "Tus aficiones" });
  await hobbies.getByRole("button", { name: "Quiero probar", exact: true }).first().click();
  await expect(hobbies.getByRole("listitem", { name: "Sala de escape" }).getByRole("button", { name: "Quiero probarlo" })).toHaveAttribute("aria-pressed", "true");
});
