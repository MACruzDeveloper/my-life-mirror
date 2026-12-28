import { expect, test } from "@playwright/test";
import { AccountPages } from "./pages/AccountPages";
import { newUser } from "./pages/users";

// RF-49 (Voluntariado): "Cómo quieres ayudar" se guarda (migración 0052) y ordena la página.
test("Voluntariado: animales y «Con dinero» siguen tras recargar; las ideas empiezan por animales y donar sube arriba", async ({ page }) => {
  await new AccountPages(page).register(newUser());
  // Lo que cambió administración (el vídeo del medio) llega tarde a propósito, después de bajar a las ideas:
  // su bloque tiene que guardar el sitio, o al llegar empujaría las ideas fuera de la vista (falló así en GitHub).
  let releaseLanding = () => {};
  const landingHeld = new Promise<void>((resolve) => (releaseLanding = resolve));
  await page.route("**/api/categories/landing?**", async (route) => {
    await landingHeld;
    await route.continue();
  });
  await page.goto("/categorias/voluntariado");
  const helping = page.getByRole("region", { name: "Cómo quieres ayudar" });
  const isSaved = (fragment: string) => page.waitForResponse((response) => response.url().endsWith("/api/agenda/volunteering") && response.request().method() === "POST" && response.request().postData()?.includes(fragment) === true);

  let saved = isSaved('"animals"');
  await helping.getByRole("button", { name: "Animales" }).click();
  expect((await saved).ok()).toBe(true);
  // La respuesta dice qué ha cambiado y lleva hasta allí.
  await expect(helping.getByRole("status")).toContainText("Las ideas para ayudar empiezan ahora por Animales.");
  await helping.getByRole("button", { name: "Ver las ideas" }).click();
  await expect(page.getByRole("region", { name: "Ideas para ayudar" })).toBeInViewport();
  const landingArrived = page.waitForResponse((response) => response.url().includes("/api/categories/landing?"));
  releaseLanding();
  await landingArrived;
  await expect(page.getByRole("region", { name: "Ideas para ayudar" })).toBeInViewport();
  saved = isSaved('"money"');
  await helping.getByRole("button", { name: "Con dinero" }).click();
  expect((await saved).ok()).toBe(true);

  await page.reload();
  for (const name of ["Animales", "Con dinero"]) await expect(helping.getByRole("button", { name })).toHaveAttribute("aria-pressed", "true");
  const ideas = page.getByRole("region", { name: "Ideas para ayudar" });
  await expect(ideas.getByRole("listitem").first()).toHaveAccessibleName("Pasear perros de una protectora");
  await expect(ideas.getByRole("listitem").first()).toContainText("Para ti");

  // Con dinero, «Cómo elegir una ONG» va antes que las ideas.
  const charity = page.getByRole("region", { name: "Cómo elegir una ONG" });
  expect((await charity.boundingBox())!.y).toBeLessThan((await ideas.boundingBox())!.y);
});

// RF-49 (Voluntariado, fase 2): "Tu huella" se guarda (migración 0054); la letra de la casa y la etiqueta del coche traen su consejo.
test("Tu huella: el transporte público, una casa G y un coche B siguen tras recargar, con sus consejos", async ({ page }) => {
  await new AccountPages(page).register(newUser());
  await page.goto("/categorias/voluntariado");
  const isSaved = (fragment: string) => page.waitForResponse((response) => response.url().endsWith("/api/agenda/footprint") && response.request().method() === "POST" && response.request().postData()?.includes(fragment) === true);
  const habits = page.getByRole("region", { name: "Tu huella" });
  const homeAndCar = page.getByRole("region", { name: "Tu casa y tu coche" });

  let saved = isSaved('"publicTransport"');
  await habits.getByRole("listitem", { name: "Usar el transporte público" }).getByRole("button", { name: "Ya lo hago" }).click();
  expect((await saved).ok()).toBe(true);
  saved = isSaved('"homeRating":"G"');
  await homeAndCar.getByRole("button", { name: "G", exact: true }).click();
  expect((await saved).ok()).toBe(true);
  saved = isSaved('"carLabel":"b"');
  await homeAndCar.getByRole("button", { name: "B (amarilla)" }).click();
  expect((await saved).ok()).toBe(true);

  await page.reload();
  await expect(habits.getByRole("listitem", { name: "Usar el transporte público" }).getByRole("button", { name: "Ya lo hago" })).toHaveAttribute("aria-pressed", "true");
  await expect(habits).toContainText("Ya haces 1");
  await expect(homeAndCar).toContainText("aislar la fachada");
  await expect(homeAndCar).toContainText("Palma, desde enero de 2027");
});
