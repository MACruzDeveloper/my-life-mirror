import { expect, test } from "@playwright/test";
import { AccountPages } from "./pages/AccountPages";
import { InterviewPage } from "./pages/InterviewPage";
import { newUser } from "./pages/users";

// RF-49 (Salud): "Tus hábitos" y "Tu ritual para dormir" solo se guardan con Salud activa (sensible, con consentimiento; migración 0056).
test("Salud: sin activarla se ve cómo empezar pero no se guarda; activada, los hábitos y el ritual de ejemplo siguen tras recargar", async ({ page }) => {
  await new AccountPages(page).register(newUser());
  expect((await page.request.post("/api/agenda/health", { data: { doing: [], changing: ["tobacco"] } })).status()).toBe(409);

  await page.goto("/categorias/salud");
  const habits = page.getByRole("region", { name: "Tus hábitos" });
  await habits.getByRole("button", { name: "Fumar o vapear" }).click();
  await expect(habits).toContainText("activa antes esta categoría");
  await expect(habits.getByRole("status")).not.toContainText("Guardado");
  await expect(habits.getByRole("region", { name: "Cómo empezar" })).toContainText("Médico de cabecera, Farmacia");
  // Quién puede ayudar y la ayuda urgente, siempre a la vista.
  await expect(page.getByRole("region", { name: "Quién te puede ayudar" }).getByRole("link", { name: "¿Necesitas ayuda ahora?" })).toHaveAttribute("href", "/ayuda");

  const interview = new InterviewPage(page);
  await interview.open();
  await interview.startIfFirstTime();
  await interview.categoryOption("Salud").click();
  await interview.consentDialog().getByRole("button", { name: "Aceptar y activar" }).click();
  await expect(interview.categoryOption("Salud")).toHaveAttribute("aria-pressed", "true");

  await page.goto("/categorias/salud");
  const saved = page.waitForResponse((response) => response.url().endsWith("/api/agenda/health") && response.request().method() === "POST" && response.request().postData()?.includes("alcohol") === true);
  await habits.getByRole("button", { name: "Caminar a diario" }).click();
  await habits.getByRole("button", { name: "Beber alcohol" }).click();
  expect((await saved).ok()).toBe(true);
  await expect(habits.getByRole("link", { name: /Alcohólicos Anónimos/ })).toHaveAttribute("href", "https://www.aa.org/es/find-aa");

  const ritual = page.getByRole("region", { name: "Tu ritual para dormir" });
  await ritual.getByRole("button", { name: "Usar el ejemplo" }).click();
  await ritual.getByRole("textbox", { name: "Qué haces en el paso 4" }).fill("Dormir");
  await ritual.getByRole("button", { name: "Guardar" }).click();
  await expect(ritual.getByRole("status")).toHaveText("Ritual guardado.");

  await page.reload();
  await expect(habits.getByRole("button", { name: "Caminar a diario" })).toHaveAttribute("aria-pressed", "true");
  await expect(habits.getByRole("button", { name: "Beber alcohol" })).toHaveAttribute("aria-pressed", "true");
  await expect(ritual.getByLabel("Hora del paso 1")).toHaveValue("22:00");
  await expect(ritual.getByRole("textbox", { name: "Qué haces en el paso 4" })).toHaveValue("Dormir");
});
