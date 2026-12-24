import { expect, test } from "@playwright/test";
import { AccountPages } from "./pages/AccountPages";
import { newUser } from "./pages/users";

// RF-49 (Deporte): el punto de partida se guarda en el servidor (migración 0041) y ordena el catálogo sin quitar ningún deporte.
test("Encuentra tu deporte: sin rutina y buscando algo suave, primero la natación; sigue tras recargar y el rugby no desaparece", async ({ page }) => {
  await new AccountPages(page).register(newUser());
  await page.goto("/categorias/deporte");
  const finder = page.getByRole("region", { name: "Encuentra tu deporte" });

  const form = finder.getByRole("form", { name: "Tu punto de partida" });
  await form.getByRole("radio", { name: "Nada" }).check();
  await form.getByRole("radio", { name: "Algo suave, que cuide espalda y articulaciones" }).check();
  await form.getByRole("button", { name: "Guardar" }).click();

  const sports = finder.getByRole("list", { name: "Encuentra tu deporte" }).getByRole("listitem");
  await expect(sports.first()).toContainText("Natación");
  await expect(sports.first()).toContainText("Encaja con lo que buscas");

  await page.reload();
  await expect(finder).toContainText("Nada · 2 días a la semana");
  await expect(sports.first()).toContainText("Natación");
  await finder.getByRole("button", { name: "Ver todos (35)" }).click();
  await expect(sports.last()).toContainText("Rugby");
});
