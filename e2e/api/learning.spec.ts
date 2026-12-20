import { expect, test } from "@playwright/test";
import { AccountPages } from "./pages/AccountPages";
import { newUser } from "./pages/users";

// RF-49 (Formación): los retos se guardan en el servidor (migración 0040); una idea de la lista se apunta como reto y lo conseguido pasa abajo.
test("Retos de aprendizaje: uno escrito y otro de las ideas, se consigue uno y todo sigue tras recargar", async ({ page }) => {
  await new AccountPages(page).register(newUser());
  await page.goto("/categorias/formacion");
  const goals = page.getByRole("region", { name: "Tus retos de aprendizaje" });

  const form = goals.getByRole("form", { name: "Nuevo reto" });
  await form.getByLabel("Qué quieres conseguir").fill("Sacarme el B2 de inglés");
  await form.getByRole("combobox", { name: "Tipo" }).click();
  await page.getByRole("option", { name: "Idioma" }).click();
  await form.getByRole("button", { name: "Añadir" }).click();
  await expect(goals.getByText("Sacarme el B2 de inglés")).toBeVisible();

  const ideas = page.getByRole("region", { name: "Ideas para formarte" });
  await ideas.getByRole("button", { name: "Apuntar como reto: Primeros auxilios" }).click();
  await expect(ideas.getByText("Ya está en tus retos")).toBeVisible();

  await goals.getByRole("button", { name: "Marcar «Primeros auxilios» como conseguido" }).click();
  const achieved = goals.getByRole("list").last();
  await expect(goals.getByRole("heading", { name: "Lo que ya has conseguido" })).toBeVisible();
  await expect(achieved).toContainText("Primeros auxilios");

  await page.reload();
  await expect(goals.getByText("Sacarme el B2 de inglés")).toBeVisible();
  await expect(goals.getByRole("list").last()).toContainText("Conseguido el");
});

// RF-49 (Formación): "Aprender a tocar". Los filtros se suman; un instrumento se apunta como reto de tipo instrumento (migración 0048).
test("Aprender a tocar: fácil y sin molestar deja el teclado, que se apunta como reto y sigue tras recargar", async ({ page }) => {
  await new AccountPages(page).register(newUser());
  await page.goto("/categorias/formacion");
  const instruments = page.getByRole("region", { name: "Aprender a tocar" });
  await instruments.getByRole("button", { name: "Fácil para empezar" }).click();
  await instruments.getByRole("button", { name: "En casa sin molestar" }).click();
  const cards = instruments.getByRole("list", { name: "Aprender a tocar" }).getByRole("listitem");
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toHaveAccessibleName("Piano o teclado");
  await expect(cards.first().getByRole("link", { name: /clases de piano/ })).toHaveAttribute("href", /query=clases%20de%20piano/);

  await cards.first().getByRole("button", { name: "Apuntar como reto: Piano o teclado" }).click();
  await expect(cards.first().getByText("En tus retos")).toBeVisible();

  await page.reload();
  await expect(page.getByRole("region", { name: "Tus retos de aprendizaje" }).getByText("Aprender a tocar el piano")).toBeVisible();
  await expect(instruments.getByRole("listitem", { name: "Piano o teclado" }).getByText("En tus retos")).toBeVisible();
});
