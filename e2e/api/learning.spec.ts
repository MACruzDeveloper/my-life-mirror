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
