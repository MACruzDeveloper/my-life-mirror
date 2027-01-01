import { expect, type Locator, type Page } from "@playwright/test";

/** Privacidad y datos: exportar y eliminar la cuenta (RF-05). */
export class DataPrivacyPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async open() {
    await this.page.goto("/perfil/datos");
  }

  /** RF-40: el interruptor de las ideas personalizadas con IA. */
  aiIdeasSwitch() {
    return this.page.getByRole("switch", { name: /ideas personalizadas con ia/i });
  }

  /** RF-45: sugerencias de la IA a partir de las experiencias. */
  aiSuggestionsSwitch() {
    return this.page.getByRole("switch", { name: /sugerencias de la ia a partir de tus experiencias/i });
  }

  /** RF-40: activa o desactiva las ideas personalizadas con IA y espera a que se guarde. */
  setAiIdeas(enabled: boolean) {
    return this.toggle(this.aiIdeasSwitch(), "/api/accounts/ai-ideas", enabled);
  }

  /** RF-45: activa o desactiva las sugerencias de la IA y espera a que se guarde. */
  setAiSuggestions(enabled: boolean) {
    return this.toggle(this.aiSuggestionsSwitch(), "/api/accounts/ai-suggestions", enabled);
  }

  /** El interruptor es optimista (se marca antes de guardar): sin esperar la respuesta, cambiar de página la cortaba. */
  private async toggle(control: Locator, endpoint: string, enabled: boolean) {
    const saved = this.page.waitForResponse((response) => new URL(response.url()).pathname === endpoint && response.ok());
    await control.click();
    await (enabled ? expect(control).toBeChecked() : expect(control).not.toBeChecked());
    await saved;
  }

  /** RF-43: la sección de experiencias compartidas. */
  sharedExperiences() {
    return this.page.getByRole("region", { name: "Experiencias compartidas" });
  }

  async exportData() {
    const download = this.page.waitForEvent("download");
    await this.page.getByRole("button", { name: "Descargar mis datos" }).click();
    return download;
  }

  async deleteAccount(password: string) {
    await this.page.getByRole("button", { name: "Eliminar mi cuenta" }).click();
    const dialog = this.page.getByRole("dialog");
    await dialog.getByLabel(/contraseña/i).fill(password);
    await dialog.getByRole("button", { name: "Eliminar definitivamente" }).click();
  }
}
