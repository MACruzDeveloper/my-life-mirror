import { expect, type Page } from "@playwright/test";

/** La entrevista (RF-10) con sus categorías (RF-06/07) y el consentimiento (RF-04). */
export class InterviewPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async open() {
    await this.page.goto("/perfil/entrevista");
    await expect(this.page.getByRole("heading", { level: 1 })).toBeVisible();
  }

  category(name: string) {
    return this.page.getByRole("checkbox", { name: new RegExp(`^${name}`, "i") });
  }

  /** UX-07: en la primera entrevista, el botón de una categoría en el paso 2 (se marca al tocarlo). */
  categoryOption(name: string) {
    return this.page.getByRole("region", { name: "¿De qué quieres hablar?" }).locator("button[aria-pressed]").filter({ hasText: new RegExp(`^${name}`, "i") });
  }

  /** En «Mi perfil» es el `h1`; la primera vez, dentro de Inicio, un `h2` (el `h1` es el de la bienvenida). */
  title() {
    return this.page.getByRole("heading", { name: /^(tu entrevista|actualiza tus respuestas)$/i });
  }

  /** UX-07: pasa del paso 1 (introducción) al 2 (categorías) si está en él. */
  async startIfFirstTime() {
    // Antes, a que la entrevista termine de cargar (tras recargar o llegar desde Inicio aún sale el
    // indicador de carga). Por su título: el h1 de Inicio también vale para "un h1" mientras se navega.
    await expect(this.title()).toBeVisible();
    const start = this.page.getByRole("button", { name: "Empezar", exact: true });
    if (await start.isVisible()) await start.click();
  }

  isChoosingCategories() {
    return this.page.getByRole("heading", { name: "¿De qué quieres hablar?" }).isVisible();
  }

  /**
   * UX-07: lleva a las preguntas desde cualquier paso (recargar la primera entrevista vuelve al paso 1). Con
   * `name`, además, a la pregunta de esa categoría (la primera vez, la tarjeta enseña una cada vez).
   */
  async goToQuestions(name?: string) {
    await this.startIfFirstTime();
    const next = this.page.getByRole("button", { name: "Ir a las preguntas" });
    if (await next.isVisible()) await next.click();
    if (name) await this.showQuestion(name);
  }

  /** UX-07: la primera vez, la lista numerada de las categorías elegidas, junto a la tarjeta. */
  steps() {
    return this.page.getByRole("list", { name: "Tus categorías" });
  }

  /** UX-07: la primera vez, pasa la tarjeta a la pregunta de una categoría (desde la lista); al actualizar, ya están todas. */
  async showQuestion(name: string) {
    const step = this.steps().getByRole("button", { name: new RegExp(`^${name}`, "i") });
    // Reintenta: justo tras guardar, la tarjeta aún enseña esa pregunta y un instante después pasa a la siguiente.
    await expect(async () => {
      if ((await step.count()) > 0 && !(await this.question(name).isVisible())) await step.click();
      await expect(this.question(name)).toBeVisible({ timeout: 1000 });
    }).toPass();
  }

  /** RF-42: abre "¿Qué te lo pone difícil?" de una categoría (con puntuación baja) y devuelve su grupo de situaciones. */
  async openDifficulties(name: string) {
    await this.goToQuestions(name);
    await this.question(name).getByRole("button", { name: /qué te lo pone difícil/i }).click();
    return this.page.getByRole("group", { name: new RegExp(`qué te lo pone difícil\\? ${name}`, "i") });
  }

  /** UX-06: al actualizar, las categorías van en acordeones plegados; los abre si hace falta. */
  async openCategories() {
    for (const title of [/^tus categorías/i, /^requieren tu consentimiento/i]) {
      const summary = this.page.getByRole("button", { name: title });
      if ((await summary.count()) > 0 && (await summary.getAttribute("aria-expanded")) === "false") await summary.click();
    }
  }

  async activate(name: string) {
    await this.startIfFirstTime();
    if (await this.isChoosingCategories()) {
      const option = this.categoryOption(name);
      if ((await option.getAttribute("aria-pressed")) !== "true") await option.click();
      await expect(option).toHaveAttribute("aria-pressed", "true");
      return;
    }
    await this.openCategories();
    await this.category(name).check();
    await expect(this.category(name)).toBeChecked();
  }

  consentDialog() {
    return this.page.getByRole("dialog");
  }

  async score(name: string, value: number) {
    await this.goToQuestions(name);
    await this.page.getByRole("group", { name: `Puntuación de ${name}` }).getByRole("button", { name: String(value), exact: true }).click();
  }

  /** La pregunta de una categoría (todo lo suyo: puntuación, experiencia, su "Guardar"). */
  question(name: string) {
    return this.page.locator(`[id^="pregunta-"]`).filter({ has: this.page.getByRole("group", { name: `Puntuación de ${name}` }) });
  }

  /** RF-41: abre "¿Qué te ayuda en esta área?" de una categoría y devuelve su grupo de opciones. */
  async openHelps(name: string) {
    await this.goToQuestions(name);
    await this.question(name).getByRole("button", { name: /qué te ayuda/i }).click();
    return this.page.getByRole("group", { name: new RegExp(`qué te ayuda\\? ${name}`, "i") });
  }

  /** RF-44: escribe y añade una experiencia al diario de una categoría (el diario debe estar abierto o se abre). */
  async addExperience(name: string, text: string) {
    await this.goToQuestions(name);
    const question = this.question(name);
    const field = question.getByLabel("Nueva experiencia");
    if (!(await field.isVisible())) await question.getByRole("button", { name: /tus experiencias/i }).click();
    await field.fill(text);
    await question.getByRole("button", { name: "Añadir" }).click();
    await expect(this.experience(name, text)).toBeVisible();
  }

  /** RF-44: una experiencia del diario de una categoría, por su texto. */
  experience(name: string, text: string) {
    return this.question(name).getByRole("listitem").filter({ hasText: text });
  }

  /** UX-05: "Cambios guardados", que se abre solo si el guardado abre una idea nueva. */
  savedIdeaDialog() {
    return this.page.getByRole("dialog", { name: "Cambios guardados" });
  }

  /**
   * UX-05: guarda una categoría con su botón; termina con "Guardado ahora" o con la ventana de la idea. La primera
   * vez (UX-07), con «Guardar y seguir» de su tarjeta, que pasa a la siguiente: termina cuando deja de ser la actual.
   */
  async save(name: string) {
    await this.showQuestion(name);
    const cardButton = this.question(name).getByRole("button", { name: /^Guardar y (seguir|terminar)$/ });
    if (await cardButton.isVisible()) {
      await cardButton.click();
      await expect(this.steps().locator("button:not([aria-current])").filter({ hasText: new RegExp(`^\\d+${name}`, "i") }).or(this.savedIdeaDialog())).toBeVisible();
      return;
    }
    await this.page.getByRole("button", { name: `Guardar ${name}`, exact: true }).click();
    // "Guardado ahora" en concreto: tras marcar una opción puede haber otro estado ("✓ Guardado · …", RF-42).
    await expect(this.question(name).getByRole("status").filter({ hasText: /guardado ahora/i }).or(this.savedIdeaDialog())).toBeVisible();
  }
}
