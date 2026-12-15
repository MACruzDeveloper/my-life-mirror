import { expect, test } from "@playwright/test";
import { AccountPages } from "./pages/AccountPages";
import { newUser } from "./pages/users";

// RF-49 (Finanzas): Tu dinero se guarda en el servidor (migración 0039), el resumen pasa todo a cada mes y la calculadora usa los gastos de la tabla.
test("Tu dinero: un ingreso y un gasto dan el resumen del mes, siguen tras recargar y el gasto sirve en la calculadora", async ({ page }) => {
  await new AccountPages(page).register(newUser());
  await page.goto("/categorias/economia");
  const money = page.getByRole("region", { name: "Tu dinero" });
  const summary = money.getByLabel("Resumen de cada mes");

  const incomeForm = money.getByRole("form", { name: "Añadir un ingreso" });
  await incomeForm.getByLabel("Nombre").fill("Sueldo");
  await incomeForm.getByLabel("Cantidad").fill("2.000");
  await incomeForm.getByRole("button", { name: "Añadir" }).click();
  await expect(money.getByText("Sueldo")).toBeVisible();

  await money.getByRole("tab", { name: "Gastos" }).click();
  const expenseForm = money.getByRole("form", { name: "Añadir un gasto" });
  await expenseForm.getByLabel("Nombre").fill("Plataformas de series");
  await expenseForm.getByLabel("Cantidad").fill("600");
  await expenseForm.getByRole("combobox", { name: "Cada cuánto" }).click();
  await page.getByRole("option", { name: "Al año" }).click();
  await expenseForm.getByRole("button", { name: "Añadir" }).click();
  await expect(summary).toContainText("1950");

  await page.reload();
  await expect(summary).toContainText("1950");
  await expect(summary).toContainText("Ahorras el 98 %");

  const calculator = page.getByRole("region", { name: "Calculadora" });
  await calculator.getByRole("button", { name: "Si dejo de pagar" }).click();
  await calculator.getByRole("combobox", { name: "Elige uno de tus gastos" }).click();
  await page.getByRole("option", { name: "Plataformas de series" }).click();
  await expect(calculator.getByRole("textbox", { name: "Lo que dejo de pagar al mes" })).toHaveValue("50");
  await expect(calculator).toContainText("600");
});
