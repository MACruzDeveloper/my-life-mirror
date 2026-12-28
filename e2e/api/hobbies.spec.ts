import { expect, test } from "@playwright/test";
import { AccountPages } from "./pages/AccountPages";
import { newUser } from "./pages/users";

// RF-49 (Vida social): "Tus aficiones" se guardan en el servidor (migración 0044), una marca por afición, con su filtro.
test("Tus aficiones: marcar Leer como «Me gusta», cambiar a «Quiero probar» y encontrarla en su filtro tras recargar", async ({ page }) => {
  await new AccountPages(page).register(newUser());
  await page.goto("/categorias/vidaSocial");
  const section = page.getByRole("region", { name: "Tus aficiones" });
  const reading = section.getByRole("listitem", { name: "Leer" });

  await expect(reading.getByRole("link", { name: /Buscar cerca de ti: «club de lectura»/ })).toHaveAttribute("href", "https://www.google.com/maps/search/?api=1&query=club%20de%20lectura");
  await reading.getByRole("button", { name: "Me gusta" }).click();
  await expect(reading.getByRole("button", { name: "Me gusta" })).toHaveAttribute("aria-pressed", "true");
  // Antes de recargar, que el servidor haya guardado el cambio (las peticiones salen en orden).
  const saved = page.waitForResponse((response) => response.url().endsWith("/api/agenda/hobbies") && response.request().method() === "POST" && response.request().postData()?.includes("wantsToTry") === true);
  await reading.getByRole("button", { name: "Quiero probar" }).click();
  await saved;
  await expect(reading.getByRole("button", { name: "Me gusta" })).toHaveAttribute("aria-pressed", "false");

  await page.reload();
  await section.getByRole("group", { name: "Filtrar aficiones" }).getByRole("button", { name: "Quiero probar" }).click();
  const cards = section.getByRole("list", { name: "Tus aficiones" }).getByRole("listitem");
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toHaveAccessibleName("Leer");
  await expect(cards.first().getByRole("button", { name: "Quiero probar" })).toHaveAttribute("aria-pressed", "true");
});
