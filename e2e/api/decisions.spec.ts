import { expect, test } from "@playwright/test";
import { AccountPages } from "./pages/AccountPages";
import { newUser } from "./pages/users";

const isoDay = (offsetDays: number) => new Date(Date.now() + offsetDays * 86_400_000).toISOString().slice(0, 10);

// RF-51: el diario de decisiones (migración 0065), en Resultados.
test.describe("RF-51: diario de decisiones", () => {
  test("se apunta una decisión, se revisa cuando toca, sigue tras recargar y se borra con confirmación", async ({ page }) => {
    await new AccountPages(page).register(newUser());
    await page.goto("/perfil/resultados");
    const section = page.getByRole("region", { name: "Tus decisiones" });

    await section.getByRole("button", { name: "Apuntar una decisión" }).click();
    await section.getByRole("textbox", { name: /Qué decidiste/ }).fill("Apuntarme a clases de inglés");
    await section.getByRole("button", { name: "Lo consulté con la almohada" }).click();
    await section.getByRole("button", { name: "Apuntar", exact: true }).click();
    await expect(section.getByRole("status")).toContainText("Apuntada");
    await expect(section.getByRole("listitem").filter({ hasText: "Apuntarme a clases de inglés" })).toContainText("Se revisa el");

    // Una que ya toca revisar: decidida hace tres días, con la revisión hoy.
    const created = await page.request.post("/api/categories/decisions", { data: { title: "Ir al concierto", decidedOn: isoDay(-3), reviewOn: isoDay(0), influences: ["friends"] } });
    expect(created.status()).toBe(201);
    await page.reload();
    const due = section.getByRole("listitem").filter({ hasText: "Ir al concierto" });
    await due.getByRole("button", { name: "Bien" }).click();
    await due.getByRole("button", { name: "Sí" }).click();
    await due.getByRole("button", { name: "Guardar la revisión" }).click();
    await expect(section.getByText("Salió bien y lo repetirías.")).toBeVisible();

    await page.reload();
    await expect(section.getByText("Salió bien y lo repetirías.")).toBeVisible();
    await expect(section.getByRole("listitem").filter({ hasText: "Apuntarme a clases de inglés" })).toBeVisible();

    await section.getByRole("button", { name: "Eliminar «Ir al concierto»" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Eliminar" }).click();
    await expect(section.getByText("Ir al concierto")).toHaveCount(0);
  });

  test("el servidor rechaza opciones fuera del catálogo y fechas imposibles, y nunca deja revisar la de otra persona", async ({ page, browser }) => {
    await new AccountPages(page).register(newUser());
    const base = { title: "Mudarme", decidedOn: isoDay(-1), reviewOn: isoDay(30) };

    for (const data of [
      { ...base, title: "   " },
      { ...base, title: "x".repeat(121) },
      { ...base, influences: ["tarot"] },
      { ...base, decidedOn: isoDay(5) },
      { ...base, reviewOn: isoDay(-2) },
      { ...base, reviewOn: isoDay(800) },
    ]) {
      expect((await page.request.post("/api/categories/decisions", { data })).status(), JSON.stringify(data)).toBe(400);
    }
    const created = await page.request.post("/api/categories/decisions", { data: base });
    expect(created.status()).toBe(201);
    const { id } = (await created.json()) as { id: string };

    const other = await browser.newPage();
    await new AccountPages(other).register(newUser());
    expect((await other.request.patch("/api/categories/decisions", { data: { id, outcome: "bad", wouldRepeat: "no" } })).status()).toBe(404);
    expect((await other.request.delete(`/api/categories/decisions?id=${id}`)).status()).toBe(404);
    expect(await (await other.request.get("/api/categories/decisions")).json()).toEqual([]);
    await other.close();
  });
});
