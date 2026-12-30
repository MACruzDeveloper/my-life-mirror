import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { AccountPages } from "./pages/AccountPages";
import { rawRows } from "./pages/admin";
import { DataPrivacyPage } from "./pages/DataPrivacyPage";
import { InterviewPage } from "./pages/InterviewPage";
import { newUser } from "./pages/users";

test.describe("RF-05: exportar y eliminar mis datos", () => {
  // SEC-06: lo íntimo, cifrado en la base; en la app y en la exportación, tal cual.
  test("la exportación incluye la cuenta y las puntuaciones guardadas, que en la base están cifradas", async ({ page }) => {
    const user = newUser();
    await new AccountPages(page).register(user);
    const interview = new InterviewPage(page);
    await interview.open();
    await interview.activate("Finanzas");
    await interview.score("Finanzas", 4);
    await interview.save("Finanzas");

    const privacy = new DataPrivacyPage(page);
    await privacy.open();
    const download = await privacy.exportData();
    const exported = await readFile(await download.path(), "utf8");

    expect(exported).toContain(user.email);
    expect(exported).toContain("Finanzas");
    expect(exported).toMatch(/"score":\s*4/);

    const [profile] = await rawRows(user.email, "profiles");
    const [assessment] = await rawRows(user.email, "assessments");
    expect(profile.name).toMatch(/^v1\./);
    expect(profile.name).not.toContain(user.name);
    expect(assessment.score).toMatch(/^v1\./);
  });

  test("eliminar la cuenta (con la contraseña) borra el acceso: no se puede volver a entrar", async ({ page }) => {
    const user = newUser();
    const account = new AccountPages(page);
    await account.register(user);

    const privacy = new DataPrivacyPage(page);
    await privacy.open();
    await privacy.deleteAccount(user.password);
    await expect(page).toHaveURL(/\/$/);

    await account.login(user);
    await expect(page.getByRole("alert")).toContainText(/incorrectos/i);
  });

  test("con una contraseña equivocada no borra nada", async ({ page }) => {
    const user = newUser();
    const account = new AccountPages(page);
    await account.register(user);

    const privacy = new DataPrivacyPage(page);
    await privacy.open();
    await privacy.deleteAccount("no-es-la-clave");
    await expect(page.getByRole("dialog").getByRole("alert")).toBeVisible();

    await page.goto("/inicio");
    await expect(page).toHaveURL(/\/inicio$/);
  });
});
