import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { createAdmin } from "./pages/admin";
import { AccountPages } from "./pages/AccountPages";
import { newUser } from "./pages/users";

// ADM-04: los vídeos de inspiración se gestionan desde el panel, por categoría e idioma.
test("administración añade un vídeo en español a Deporte, se ve en su página y, al quitarlo, desaparece", async ({ page }, testInfo) => {
  // Toca datos globales (los vídeos de Deporte): una sola vez, no a la vez en móvil y en escritorio.
  test.skip(testInfo.project.name === "mobile", "datos globales: se prueba una vez");
  const youtubeId = randomUUID().replaceAll("-", "").slice(0, 11);
  // Un título propio: Deporte ya tiene sus vídeos (0041), y así no se confunde con ninguno.
  const title = `Lo que el ejercicio hace por tu cerebro ${youtubeId}`;
  await new AccountPages(page).login(await createAdmin());
  await page.waitForURL(/\/(inicio|perfil)/);

  // La lista se pagina: se filtra por la categoría y se ven todas sus filas, como haría una persona.
  async function openSportVideos() {
    await page.goto("/admin");
    await page.getByRole("tab", { name: "Vídeos" }).click();
    await page.getByRole("combobox", { name: "Filtrar por categoría" }).click();
    await page.getByRole("option", { name: "Deporte" }).click();
    await page.getByRole("combobox", { name: /Por página/ }).click();
    await page.getByRole("option", { name: "25" }).click();
  }

  await openSportVideos();
  const form = page.getByRole("form", { name: "Añadir un vídeo" });
  await form.getByRole("combobox", { name: /Categoría/ }).click();
  await page.getByRole("option", { name: "Deporte" }).click();
  await form.getByRole("combobox", { name: /Idioma/ }).click();
  await page.getByRole("option", { name: "Español" }).click();
  await form.getByLabel(/Enlace de YouTube/).fill(`https://www.youtube.com/watch?v=${youtubeId}`);
  await form.getByLabel(/Título/).fill(title);
  await form.getByRole("button", { name: "Añadir", exact: true }).click();
  await expect(page.getByRole("table", { name: "Vídeos y podcasts" })).toContainText(title);

  // Editar: cambiarle el idioma (un error al añadirlo) y volver a dejarlo como estaba.
  const row = page.getByRole("row").filter({ hasText: title });
  await row.getByRole("button", { name: /Editar/ }).click();
  const editForm = page.getByRole("form", { name: "Editar el vídeo" });
  await expect(editForm).toBeInViewport();
  await expect(editForm.getByLabel(/Título/)).toHaveValue(title);
  await editForm.getByRole("combobox", { name: /Idioma/ }).click();
  await page.getByRole("option", { name: "Inglés" }).click();
  await editForm.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(row).toContainText("Inglés");
  await row.getByRole("button", { name: /Editar/ }).click();
  await editForm.getByRole("combobox", { name: /Idioma/ }).click();
  await page.getByRole("option", { name: "Español" }).click();
  await editForm.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(row).toContainText("Español");

  // En la página, con los demás en español. (Si no hubiera ninguno en español, saldrían los de otro idioma: lo prueba InspirationVideos.test.ts.)
  await page.goto("/categorias/deporte");
  const videos = page.getByRole("region", { name: "Para inspirarte" });
  await expect(videos).toContainText(title);

  await openSportVideos();
  await page.getByRole("button", { name: `Borrar «${title}»` }).click();
  await expect(page.getByRole("table", { name: "Vídeos y podcasts" })).not.toContainText(title);

  await page.goto("/categorias/deporte");
  await expect(videos.getByRole("listitem").first()).toBeVisible();
  await expect(videos).not.toContainText(title);
});

test("una cuenta sin rol de administración no puede añadir vídeos (403)", async ({ page }) => {
  await new AccountPages(page).register(newUser());

  const response = await page.request.post("/api/admin/videos", { data: { kind: "video", categoryKey: "deporte", locale: "es", youtubeUrl: "BHY0FxzoKZE", title: "x" } });
  expect(response.status()).toBe(403);
});
