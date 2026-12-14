import { expect, test } from "@playwright/test";
import { AccountPages } from "./pages/AccountPages";
import { newUser } from "./pages/users";

// RF-49: Vida social, la página completa (migración 0036).
test("apuntar una idea la lleva a los próximos planes; un contacto y «Hemos quedado» siguen tras recargar, y otra cuenta no los toca", async ({ page, browser }) => {
  await new AccountPages(page).register(newUser());
  await page.goto("/categorias/vidaSocial");

  const ideas = page.getByRole("region", { name: "Una idea para…" });
  await ideas.getByRole("button", { name: "El fin de semana" }).click();
  await ideas.getByRole("button", { name: "Apuntar en mi calendario" }).click();
  await expect(ideas.getByRole("region", { name: "Tus próximos planes" }).getByRole("listitem")).toHaveCount(1);

  const contacts = page.getByRole("region", { name: "Contactos" });
  await contacts.getByRole("textbox", { name: /Nombre/ }).fill("Marta");
  await contacts.getByRole("combobox", { name: /Cada cuánto/ }).click();
  await page.getByRole("option", { name: "Cada mes" }).click();
  await contacts.getByRole("button", { name: "Añadir" }).click();
  await contacts.getByRole("button", { name: "Hemos quedado: Marta" }).click();
  await expect(contacts.getByText(/Cada mes · Os habéis visto hoy/)).toBeVisible();

  await contacts.getByRole("button", { name: "Poner fecha: Marta" }).click();
  await contacts.getByRole("button", { name: "Apuntar" }).click();
  await expect(contacts.getByText(/Planeado para el/)).toBeVisible();

  await page.reload();
  await expect(contacts.getByText(/Cada mes · Os habéis visto hoy/)).toBeVisible();

  const [favorite] = await (await page.request.get("/api/agenda/favorites")).json();
  const stranger = await (await browser.newContext()).newPage();
  await new AccountPages(stranger).register(newUser());
  expect((await stranger.request.patch("/api/agenda/favorites", { data: { id: favorite.id, lastMetOn: null } })).status()).toBe(404);
  expect((await stranger.request.delete(`/api/agenda/favorites?id=${favorite.id}`)).status()).toBe(404);

  await contacts.getByRole("button", { name: "Borrar «Marta»" }).click();
  await expect(contacts.getByText("Todavía no has añadido a nadie.")).toBeVisible();
});
