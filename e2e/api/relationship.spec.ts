import { expect, test } from "@playwright/test";
import { AccountPages } from "./pages/AccountPages";
import { InterviewPage } from "./pages/InterviewPage";
import { newUser } from "./pages/users";

// RF-49 (Pareja): "Tu situación" decide qué bloques se ven; solo se guarda con Pareja activa (sensible, con consentimiento; migración 0046).
test("Pareja: sin activarla no se guarda nada; activada, «Con pareja» y diez años juntos siguen tras recargar, con los planes de su etapa e intimidad para todos", async ({ page }) => {
  await new AccountPages(page).register(newUser());
  expect((await page.request.post("/api/agenda/relationship", { data: { status: "single" } })).status()).toBe(409);

  // Sin activarla, se puede elegir y ver el contenido; no se guarda.
  await page.goto("/categorias/pareja");
  const situation = page.getByRole("region", { name: "Tu situación" });
  await situation.getByRole("button", { name: "Sin pareja" }).click();
  await expect(situation.getByRole("status")).toContainText("Activa Pareja");
  await expect(page.getByRole("region", { name: "Conocer gente" }).getByRole("link", { name: /Abrir la web de Tinder/ })).toHaveAttribute("href", "https://tinder.com");
  await expect(page.getByRole("region", { name: "Terapia de pareja" })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Intimidad" })).toBeVisible();

  const interview = new InterviewPage(page);
  await interview.open();
  await interview.startIfFirstTime();
  await interview.categoryOption("Pareja").click();
  await interview.consentDialog().getByRole("button", { name: "Aceptar y activar" }).click();
  await expect(interview.categoryOption("Pareja")).toHaveAttribute("aria-pressed", "true");

  await page.goto("/categorias/pareja");
  await situation.getByRole("button", { name: "Con pareja" }).click();
  const sinceYear = new Date().getFullYear() - 10;
  const saved = page.waitForResponse((response) => response.url().endsWith("/api/agenda/relationship") && response.request().postData()?.includes(`"sinceYear":${sinceYear}`) === true);
  const slider = situation.getByRole("slider", { name: "Años juntos" });
  await slider.focus();
  for (let step = 0; step < 10; step++) await page.keyboard.press("ArrowRight");
  expect((await saved).ok()).toBe(true);

  await page.reload();
  await expect(situation.getByRole("button", { name: "Con pareja" })).toHaveAttribute("aria-pressed", "true");
  await expect(situation).toContainText("10 años");
  await situation.getByRole("button", { name: /Ver los planes para «Renovar»/ }).click();
  await expect(page.getByRole("region", { name: "Planes para vuestra etapa" }).getByRole("button", { name: /Renovar/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("region", { name: "Terapia de pareja" }).getByRole("link", { name: "Llamar al 016" })).toHaveAttribute("href", "tel:016");
  await expect(page.getByRole("region", { name: "Conocer gente" })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Intimidad" })).toBeVisible();
});
