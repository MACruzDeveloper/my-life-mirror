import { expect, test } from "@playwright/test";
import { AccountPages } from "./pages/AccountPages";
import { InterviewPage } from "./pages/InterviewPage";
import { newUser } from "./pages/users";

// RF-49 (Salud): "Tus hábitos" y "Tu ritual para dormir" solo se guardan con Salud activa (sensible, con consentimiento; migraciones 0056 y 0057).
test("Salud: sin activarla se ve cómo empezar pero no se guarda; activada, los hábitos, el ritual de ejemplo y «Días sin» siguen tras recargar", async ({ page }) => {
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

  // Fase 2, «Días sin»: empieza hace 10 días con 5 € al día; una recaída hoy resta un día, no vuelve a cero.
  const counters = page.getByRole("region", { name: "Días sin" });
  const tenDaysAgo = new Date(Date.now() - 10 * 86_400_000);
  const startedOn = `${tenDaysAgo.getFullYear()}-${String(tenDaysAgo.getMonth() + 1).padStart(2, "0")}-${String(tenDaysAgo.getDate()).padStart(2, "0")}`;
  await counters.getByRole("combobox", { name: "¿Qué dejas?" }).click();
  await page.getByRole("option", { name: "Sin alcohol" }).click();
  await counters.getByLabel("¿Desde cuándo?").fill(startedOn);
  await counters.getByRole("textbox", { name: /Gastabas al día/ }).fill("5");
  await counters.getByRole("button", { name: "Empezar a contar" }).click();
  const alcohol = counters.getByRole("listitem", { name: "Sin alcohol" });
  await expect(alcohol).toContainText("10días sin");
  await expect(alcohol).toContainText("50");
  await alcohol.getByRole("button", { name: "Hoy he recaído" }).click();
  await expect(alcohol.getByRole("button", { name: /Apuntado/ })).toBeDisabled();
  await page.reload();
  await expect(alcohol).toContainText("9días sin");
  await expect(alcohol).toContainText("0 días desde la última recaída");

  // «Conectado con», en todas las páginas: Salud lleva a Deporte.
  await page.getByRole("region", { name: "Conectado con" }).getByRole("link", { name: /Deporte/ }).click();
  await expect(page).toHaveURL(/\/categorias\/deporte$/);
});
