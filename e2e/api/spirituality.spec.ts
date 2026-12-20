import { expect, test } from "@playwright/test";
import { AccountPages } from "./pages/AccountPages";
import { InterviewPage } from "./pages/InterviewPage";
import { newUser } from "./pages/users";

// RF-49 y RF-04: Espiritualidad es sensible, y sin activarla (con consentimiento) no se guarda nada en ella (migración 0038).
test("un momento de calma solo se guarda con Espiritualidad activa, y «Hecho hoy» sigue tras recargar", async ({ page }) => {
  await new AccountPages(page).register(newUser());
  await page.goto("/categorias/espiritualidad");
  const moments = page.getByRole("region", { name: "Tus momentos de calma" });
  await expect(moments.getByRole("link", { name: "Activar en Categorías" })).toBeVisible();
  const practice = { categoryKey: "espiritualidad", kind: "practice", name: "Yoga" };
  expect((await page.request.post("/api/agenda/favorites", { data: practice })).status()).toBe(409);

  const interview = new InterviewPage(page);
  await interview.open();
  await interview.startIfFirstTime();
  await interview.categoryOption("Espiritualidad").click();
  await interview.consentDialog().getByRole("button", { name: "Aceptar y activar" }).click();
  await expect(interview.categoryOption("Espiritualidad")).toHaveAttribute("aria-pressed", "true");

  await page.goto("/categorias/espiritualidad");
  await moments.getByRole("combobox", { name: /Qué te sienta bien/ }).fill("Yoga");
  await page.keyboard.press("Escape");
  await moments.getByRole("button", { name: "Añadir" }).click();
  await moments.getByRole("button", { name: "Hecho hoy: Yoga" }).click();
  await expect(moments.getByText("Hecho hoy", { exact: true })).toBeVisible();
  await page.reload();
  await expect(moments.getByText("Hecho hoy", { exact: true })).toBeVisible();
});
