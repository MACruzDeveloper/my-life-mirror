import { expect, test } from "@playwright/test";
import { createAdmin } from "./pages/admin";
import { AccountPages } from "./pages/AccountPages";
import { newUser } from "./pages/users";

// ADM-05: subir un archivo de verdad al almacén (Supabase Storage local, migración 0037).
test("administración cambia el vídeo de una página por una imagen y la canción; otra persona lo ve, y no puede cambiarlo", async ({ page, browser }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "datos globales: se prueba una vez");
  await new AccountPages(page).login(await createAdmin());
  await page.waitForURL(/\/(inicio|perfil)/);
  await page.goto("/admin");
  await page.getByRole("tab", { name: "Páginas" }).click();
  const block = page.getByRole("region", { name: "Vídeo o imagen" });
  await block.locator("input[type=file]").setInputFiles("src/assets/categories/vidaSocial-friends.webp");
  await expect(page.getByText("Guardado: ya se ve en la página.")).toBeVisible();
  const imageUrl = (await block.locator("img").getAttribute("src"))!;
  await page.getByRole("region", { name: "Canción" }).locator("input[type=file]").setInputFiles("src/assets/audio/vidaSocial-ukulele.mp3");
  await expect(page.getByRole("region", { name: "Canción" }).getByRole("button", { name: "Volver a la de la app" })).toBeVisible();

  const person = await (await browser.newContext()).newPage();
  await new AccountPages(person).register(newUser());
  await person.goto("/categorias/vidaSocial");
  await expect(person.locator(`img[src="${imageUrl}"]`)).toBeAttached();
  expect((await person.request.get(imageUrl)).status()).toBe(200);
  await person.getByRole("button", { name: "Escuchar la canción" }).click();
  await expect(person.getByRole("slider", { name: /posición/i })).toBeEnabled();
  expect((await person.request.patch("/api/admin/landings", { data: { categoryKey: "vidaSocial", mediaPath: null } })).status()).toBe(403);

  await block.getByRole("button", { name: "Volver al de la app" }).click();
  await expect(block.locator("video")).toBeVisible();
  expect((await person.request.get(imageUrl)).ok()).toBe(false);
});

// ADM-06: el recorte se hace de verdad en el navegador, y los dos archivos van al almacén local.
test("administración crea una categoría y publica su página; otra persona entra en ella, al quitarla vuelve a «Próximamente», y solo se elimina si nadie la usa", async ({ page, browser }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "datos globales: se prueba una vez");
  // Un recorrido largo (dos personas, crear, publicar, quitar y eliminar): unos 20 s solo, más con toda la suite.
  test.slow();
  await new AccountPages(page).login(await createAdmin());
  await page.waitForURL(/\/(inicio|perfil)/);
  await page.goto("/admin");
  await page.getByRole("tab", { name: "Categorías" }).click();
  const name = `Creatividad ${Date.now()}`;
  await page.getByLabel("Nombre (español)").fill(name);
  await page.getByLabel("Descripción (español)").fill("Arte y hobbies.");
  await page.getByLabel("Nombre (inglés)").fill(`Creativity ${Date.now()}`);
  await page.getByLabel("Descripción (inglés)").fill("Art and hobbies.");
  await page.getByRole("button", { name: "Añadir categoría" }).click();
  await page.getByRole("button", { name: "Crear página", exact: true }).click();

  const header = page.getByRole("region", { name: "Cabecera e icono" });
  await expect(header.getByText(`«${name}»`)).toBeVisible();
  await header.locator("input[type=file]").setInputFiles("src/assets/categories/vidaSocial-1672.webp");
  await header.getByRole("radio", { name: "Paleta de pintor" }).click();
  const publish = header.getByRole("button", { name: "Publicar la página" });
  await expect(publish).toBeDisabled();
  await header.getByRole("checkbox", { name: /la he revisado/i }).check();
  await publish.click();
  await expect(page.getByText("Guardado: ya se ve en la página.")).toBeVisible();

  const person = await (await browser.newContext()).newPage();
  await new AccountPages(person).register(newUser());
  await person.goto("/categorias");
  await person.getByRole("link", { name }).click();
  await expect(person.getByRole("heading", { level: 1, name })).toBeVisible();
  const hero = person.getByTestId("category-hero").locator("picture img");
  await expect.poll(() => hero.evaluate((image) => (image as unknown as { naturalWidth: number }).naturalWidth)).toBe(1672);

  await header.getByRole("button", { name: "Quitar la página" }).click();
  await expect(page.getByText(/vuelve a «Próximamente»/)).toBeVisible();
  // Otra persona la activa: ya no se puede eliminar, solo retirar. Al dejar de usarla, sí (ADM-02).
  const ownCategories = (await (await person.request.get("/api/categories")).json()) as { id: string; name: string }[];
  const categoryId = ownCategories.find((category) => category.name === name)!.id;
  const setStatus = (activate: boolean) => person.evaluate(async ([id, action]) => (await fetch(`/api/categories/${action}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ categoryId: id }) })).status, [categoryId, activate ? "activate" : "deactivate"]);
  expect(await setStatus(true)).toBe(200);
  await person.goto("/categorias");
  await expect(person.getByRole("listitem").filter({ hasText: name })).toContainText("Próximamente");

  await page.reload();
  await page.getByRole("tab", { name: "Categorías" }).click();
  const row = page.getByRole("row", { name: new RegExp(name) });
  await expect(row).toContainText("La usa 1 persona");
  await expect(row.getByRole("button", { name: `Eliminar «${name}»` })).toBeHidden();
  const { id: catalogId } = ((await (await page.request.get("/api/admin/categories")).json()) as { id: string; translations: { es?: { name: string } } }[]).find((entry) => entry.translations.es?.name === name)!;
  const deleteFrom = (origin: typeof page) => origin.evaluate(async (id) => (await fetch("/api/admin/categories", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ categoryId: id }) })).status, catalogId);
  expect(await deleteFrom(page)).toBe(409);
  expect(await deleteFrom(person)).toBe(403);

  expect(await setStatus(false)).toBe(200);
  await page.reload();
  await page.getByRole("tab", { name: "Categorías" }).click();
  await row.getByRole("button", { name: `Eliminar «${name}»` }).click();
  await page.getByRole("button", { name: "Eliminar para siempre" }).click();
  await expect(row).toHaveCount(0);
  await person.reload();
  await expect(person.getByRole("link", { name: /aventura/i })).toBeVisible();
  await expect(person.getByText(name)).toHaveCount(0);
});
