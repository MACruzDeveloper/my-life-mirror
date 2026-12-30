import { expect, test } from "@playwright/test";
import { AccountPages } from "./pages/AccountPages";
import { rawRows } from "./pages/admin";
import { newUser } from "./pages/users";

// RF-49 (Trabajo): la situación ordena los bloques; «¿Dónde te ves?» y el trabajo soñado se guardan sin activar la categoría (no es sensible; migración 0059).
test("Trabajo: buscando trabajo, buscar sube arriba; el futuro y el trabajo soñado siguen tras recargar", async ({ page }) => {
  const user = newUser();
  await new AccountPages(page).register(user);
  await page.goto("/categorias/trabajo");

  // Sin responder, como con trabajo: buscar queda después del equilibrio.
  const top = async (name: string) => (await page.getByRole("region", { name }).boundingBox())!.y;
  expect(await top("¿Pensando en cambiar?")).toBeGreaterThan(await top("Equilibrio y desconexión"));

  const situation = page.getByRole("region", { name: "Tu situación" });
  await situation.getByRole("button", { name: "Busco trabajo" }).click();
  await expect(situation.getByRole("status")).toContainText("Buscar trabajo sube al principio");
  expect(await top("Buscar trabajo")).toBeLessThan(await top("Cuidarte en esta etapa"));
  // Sin trabajo, los derechos son la prestación y la formación, no la nómina.
  const rights = page.getByRole("region", { name: "Tus derechos" });
  await expect(rights.getByRole("link", { name: "SEPE: prestaciones" })).toHaveAttribute("href", /sepe\.es/);
  await expect(rights).not.toContainText("Entender la nómina");
  // Fase 2, «Crecer o cambiar»: sin trabajo, capitalizar el paro; la formación que paga la empresa, no.
  const grow = page.getByRole("region", { name: "Crecer o cambiar" });
  await expect(grow.getByRole("link", { name: "SEPE: capitalizar la prestación" })).toHaveAttribute("href", /sepe\.es/);
  await expect(grow).not.toContainText("Formación que paga tu empresa");

  const future = page.getByRole("region", { name: "¿Dónde te ves?" });
  const fiveYears = future.getByRole("region", { name: "Dentro de 5 años" });
  await fiveYears.getByRole("button", { name: "En otra cosa" }).click();
  await expect(fiveYears).toContainText("prueba un curso corto");
  await fiveYears.getByRole("textbox").fill("Algo con idiomas");
  await future.getByRole("button", { name: "Guardar" }).click();
  await expect(future.getByRole("status")).toHaveText("Guardado.");

  const dream = page.getByRole("region", { name: "Tu trabajo soñado" });
  await dream.getByRole("button", { name: "Diplomático/a" }).click();
  await expect(dream.getByRole("link", { name: /Ver en/ })).toHaveCount(3);

  await page.reload();
  await expect(situation.getByRole("button", { name: "Busco trabajo" })).toHaveAttribute("aria-pressed", "true");
  await expect(fiveYears.getByRole("button", { name: "En otra cosa" })).toHaveAttribute("aria-pressed", "true");
  await expect(fiveYears.getByRole("textbox")).toHaveValue("Algo con idiomas");
  await expect(dream.getByRole("button", { name: "Diplomático/a" })).toHaveAttribute("aria-pressed", "true");
  await expect(dream).toContainText("relaciones internacionales");

  // SEC-06: «¿Dónde te ves?» lleva una nota libre: en la base, cifrado entero, como el trabajo soñado.
  const [row] = await rawRows(user.email, "work_profiles");
  expect(row.future).toMatch(/^v1\./);
  expect(JSON.stringify(row)).not.toContain("Algo con idiomas");
  expect(row.dream_job).toMatch(/^v1\./);
});
