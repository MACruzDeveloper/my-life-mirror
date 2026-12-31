import { type Page, expect, test } from "@playwright/test";
import { AccountPages } from "./pages/AccountPages";
import { DataPrivacyPage } from "./pages/DataPrivacyPage";
import { createAdmin, rawRows, rawRpc, rawWrite, userIdOf } from "./pages/admin";
import { newUser } from "./pages/users";

// En serie: el borrado diario es para todas las cuentas, y uno de estos tests borraría lo antiguo que otro aún está mirando.
test.describe.configure({ mode: "serial" });

const DAY = 86_400_000;
const daysAgo = (days: number) => new Date(Date.now() - days * DAY).toISOString();

/** Las categorías de la cuenta: se crean la primera vez que se piden (ListCategories). */
async function categoriesOf(page: Page, email: string) {
  expect((await page.request.get("/api/categories")).ok()).toBe(true);
  return rawRows(email, "categories");
}

// SEC-07: el borrado diario lo hace la base (pg_cron); aquí se llama a la misma función con la fecha que haga falta.
test("caducidad: con 6 meses, avisa una semana antes y borra la nota (la puntuación se queda), la experiencia compartida y, a su día, la decisión", async ({ page }) => {
  const user = newUser();
  await new AccountPages(page).register(user);
  const userId = await userIdOf(user.email);
  const [category] = await categoriesOf(page, user.email);
  await rawWrite("assessments", "POST", { user_id: userId, category_id: category.id, score: "6", note: "Nota de hace siete meses", recorded_at: daysAgo(215) });
  await rawWrite("experiences", "POST", [
    { user_id: userId, category_id: category.id, text: "Experiencia antigua compartida", created_at: daysAgo(215), shared_at: daysAgo(214), shared_locale: "es", shared_category_key: "economia" },
    { user_id: userId, category_id: category.id, text: "Experiencia reciente", created_at: daysAgo(60), shared_at: null, shared_locale: null, shared_category_key: null },
  ]);
  // Se borrará dentro de unos días: entra en el aviso, pero todavía no en el borrado.
  await rawWrite("decisions", "POST", {
    user_id: userId,
    title: "Cambiar de piso",
    influences: "[]",
    decided_on: daysAgo(190).slice(0, 10),
    review_on: daysAgo(100).slice(0, 10),
    created_at: daysAgo(180),
  });

  const privacy = new DataPrivacyPage(page);
  await privacy.open();
  const retention = page.getByRole("radiogroup", { name: "Borrarlas pasados" });
  await expect(retention.getByRole("radio", { name: "12 meses" })).toBeChecked();
  await retention.getByRole("radio", { name: "6 meses" }).click();
  await expect.poll(async () => (await rawRows(user.email, "profiles"))[0].retention_months).toBe(6);

  await page.reload();
  await page.getByRole("button", { name: /Avisos/ }).click();
  await expect(page.getByRole("dialog")).toContainText("se borrarán 1 nota, 1 experiencia y 1 decisión de antes del");
  await page.keyboard.press("Escape");

  await rawRpc("expire_data", { p_now: new Date().toISOString() });
  const [assessment] = await rawRows(user.email, "assessments");
  expect(assessment).toMatchObject({ note: null, score: "6" });
  expect((await rawRows(user.email, "experiences")).map((row) => row.text)).toEqual(["Experiencia reciente"]);
  expect(await rawRows(user.email, "decisions")).toHaveLength(1);

  await rawRpc("expire_data", { p_now: new Date(Date.now() + 7 * DAY).toISOString() });
  expect(await rawRows(user.email, "decisions")).toHaveLength(0);
});

test("caducidad: con «nunca», el borrado diario no toca nada suyo", async ({ page }) => {
  const user = newUser();
  await new AccountPages(page).register(user);
  const userId = await userIdOf(user.email);
  const [category] = await categoriesOf(page, user.email);
  await rawWrite("experiences", "POST", { user_id: userId, category_id: category.id, text: "De hace dos años", created_at: daysAgo(730) });
  await rawWrite("profiles", "PATCH", { retention_months: null }, `user_id=eq.${userId}`);

  await rawRpc("expire_data", { p_now: new Date().toISOString() });
  expect(await rawRows(user.email, "experiences")).toHaveLength(1);
});

test("cuentas inactivas: el administrador ve en la campana cuántas hay y en el panel cuáles; usar la app quita la marca", async ({ browser }) => {
  const dormant = newUser();
  const dormantContext = await browser.newContext();
  // Por la API, sin abrir pantallas: ninguna comprobación de sesión la marca activa después de envejecerla.
  // La sesión queda en las cookies de este contexto.
  const registered = await dormantContext.request.post("/api/accounts/register", { data: { name: dormant.name, email: dormant.email, password: dormant.password } });
  expect(registered.ok()).toBe(true);
  await rawWrite("profiles", "PATCH", { last_active_at: daysAgo(400) }, `user_id=eq.${await userIdOf(dormant.email)}`);

  const admin = await createAdmin();
  const adminPage = await (await browser.newContext()).newPage();
  await new AccountPages(adminPage).login(admin);
  await adminPage.getByRole("button", { name: /Avisos/ }).click();
  await expect(adminPage.getByRole("dialog")).toContainText(/más de 12 meses sin actividad/);
  await adminPage
    .getByRole("dialog")
    .getByRole("link", { name: /sin actividad/ })
    .click();
  const row = adminPage.getByRole("row").filter({ hasText: dormant.email });
  await expect(row).toContainText("Inactiva");

  // Vuelve con la sesión que ya tenía abierta (sin iniciar sesión otra vez): eso también es actividad.
  await (await dormantContext.newPage()).goto("/inicio");
  await expect.poll(async () => new Date(String((await rawRows(dormant.email, "profiles"))[0].last_active_at)).getTime()).toBeGreaterThan(Date.now() - DAY);
  await adminPage.reload();
  await expect(adminPage.getByRole("row").filter({ hasText: dormant.email })).not.toContainText("Inactiva");
});
