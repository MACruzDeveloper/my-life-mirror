import { expect, test } from "@playwright/test";
import { AccountPages } from "./pages/AccountPages";
import { HomePage } from "./pages/HomePage";
import { InterviewPage } from "./pages/InterviewPage";
import { newUser } from "./pages/users";

// UX-12: "Guardar todo" en la barra fija de la entrevista: varias categorías de una vez. Solo al actualizar: la
// primera entrevista va una categoría cada vez (UX-07), sin barra.
test("dos notas cambiadas se guardan de una vez, siguen tras recargar, y la barra queda a la vista al bajar", { tag: "@mobile" }, async ({ page }) => {
  await new AccountPages(page).register(newUser());
  await new HomePage(page).startInterviewButton().click();
  const interview = new InterviewPage(page);
  for (const name of ["Finanzas", "Familia", "Aventura"]) await interview.activate(name);
  await interview.score("Aventura", 8);
  await interview.save("Aventura");

  // Con algo guardado, la entrevista es la de actualizar: todas las preguntas, con la barra.
  await interview.open();
  await interview.goToQuestions();
  // El de la barra que se ve: al bajar, la normal se oculta y aparece la compacta fija (en móvil, con las
  // burbujas más altas, pasa ya al puntuar). Si coinciden un instante, la compacta, que es la que queda.
  const saveAll = page.getByRole("button", { name: /^Guardar todo/ }).filter({ visible: true }).last();
  await expect(saveAll).toBeDisabled();
  await interview.score("Finanzas", 7);
  await interview.score("Familia", 6);
  await expect(saveAll).toHaveAccessibleName("Guardar todo (2)");

  // Al bajar hasta la última pregunta, el botón sigue a la vista.
  await interview.question("Finanzas").scrollIntoViewIfNeeded();
  await expect(saveAll).toBeInViewport();

  const saved = page.waitForResponse((response) => new URL(response.url()).pathname === "/api/assessments" && response.request().method() === "POST");
  await saveAll.click();
  expect(JSON.parse((await saved).request().postData() ?? "{}").entries).toHaveLength(2);
  await expect(saveAll).toBeDisabled();

  await page.reload();
  await expect(interview.question("Finanzas")).toContainText("· 7");
  await expect(interview.question("Familia")).toContainText("· 6");
});
