import { expect, test } from "@playwright/test";
import { AccountPages } from "./pages/AccountPages";
import { newUser } from "./pages/users";

// RF-49 (Aventura): "Quiero probarlo" se guarda en el servidor (migración 0042) y tiene su filtro; "Lo he hecho" lo apunta en Retos superados.
test("Experiencias para probar: marcar el rafting, encontrarlo en su filtro tras recargar y apuntarlo como reto superado", async ({ page }) => {
  await new AccountPages(page).register(newUser());
  await page.goto("/categorias/aventura");
  const section = page.getByRole("region", { name: "Experiencias para probar" });

  await section.getByRole("button", { name: "Agua" }).click();
  await section.getByRole("button", { name: /Rafting/ }).click();
  const dialog = page.getByRole("dialog", { name: "Rafting" });
  await expect(dialog.getByRole("link", { name: "Buscar cerca de ti" })).toHaveAttribute("href", "https://www.google.com/maps/search/?api=1&query=rafting");
  await dialog.getByRole("button", { name: "Quiero probarlo" }).click();
  await expect(dialog.getByRole("button", { name: "Quiero probarlo" })).toHaveAttribute("aria-pressed", "true");
  await dialog.getByRole("button", { name: "Lo he hecho" }).click();
  await expect(dialog.getByRole("status")).toHaveText("Apuntado en «Retos superados».");
  await dialog.getByRole("button", { name: "Cerrar" }).click();

  await page.reload();
  await section.getByRole("button", { name: "Quiero probarlas" }).click();
  const cards = section.getByRole("list", { name: "Experiencias para probar" }).getByRole("listitem");
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText("Rafting");
  await expect(page.getByRole("region", { name: "Retos superados" })).toContainText("Rafting");
});
