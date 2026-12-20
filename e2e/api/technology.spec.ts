import { expect, test } from "@playwright/test";
import { AccountPages } from "./pages/AccountPages";
import { newUser } from "./pages/users";

// RF-49 (Tecnología): desde cualquier página, la línea de la IA lleva a su pestaña de "La IA, para ti", y el prompt se copia.
test("La IA, para ti: desde Finanzas se abre su pestaña en Tecnología y el prompt se copia", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await new AccountPages(page).register(newUser());
  await page.goto("/categorias/economia");
  await page.getByRole("link", { name: "Verlo en Tecnología" }).click();
  await expect(page).toHaveURL(/\/categorias\/tecnologia#ia-economia$/);

  const guide = page.getByRole("region", { name: "La IA, para ti" });
  await expect(guide.getByRole("tab", { name: "Finanzas" })).toHaveAttribute("aria-selected", "true");
  const panel = guide.getByRole("tabpanel");
  await expect(panel).toContainText("Te paso mis gastos del mes");
  await panel.getByRole("button", { name: "Copiar" }).click();
  await expect(panel.getByRole("status")).toHaveText("Copiado. Pégalo en tu asistente.");
  expect(await page.evaluate<string>("navigator.clipboard.readText()")).toContain("Te paso mis gastos del mes");

  // Otra pestaña: Salud es delicada y lleva a las líneas de ayuda.
  await guide.getByRole("tab", { name: "Salud" }).click();
  await expect(guide.getByRole("tabpanel").getByRole("link", { name: "Ver las líneas de ayuda" })).toHaveAttribute("href", "/ayuda");

  // Fase 2: lo práctico del móvil, con la línea de ayuda en ciberseguridad.
  await expect(page.getByRole("region", { name: "Tu móvil y tu ordenador" }).getByRole("link", { name: /017 de INCIBE/ })).toHaveAttribute("href", "https://www.incibe.es/linea-de-ayuda-en-ciberseguridad");
});
