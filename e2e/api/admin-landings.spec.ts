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
