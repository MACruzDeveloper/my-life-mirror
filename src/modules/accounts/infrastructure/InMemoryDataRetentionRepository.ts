import { DEFAULT_RETENTION_MONTHS, type ExpiringData, type RetentionMonths, type RetentionSettings } from "../domain/DataRetention.js";
import type { DataRetentionRepository } from "../domain/DataRetentionRepository.js";

interface Account {
  settings: RetentionSettings;
  lastActive?: Date;
  expiring?: ExpiringData;
}

/**
 * Fake solo para tests — ADR-03 apartado 3.6. El borrado de verdad lo hace la base
 * (`public.expire_data`), así que aquí lo que va a caducar se fija a mano (`setExpiring`).
 */
export class InMemoryDataRetentionRepository implements DataRetentionRepository {
  private readonly accounts = new Map<string, Account>();

  /** Como al crear el perfil: plazo por defecto. */
  addAccount(userId: string, lastActive?: Date, settings: RetentionSettings = { months: DEFAULT_RETENTION_MONTHS }): void {
    this.accounts.set(userId, { settings, ...(lastActive ? { lastActive } : {}) });
  }

  setExpiring(userId: string, expiring: ExpiringData): void {
    const account = this.accounts.get(userId);
    if (account) account.expiring = expiring;
  }

  lastActiveOf(userId: string): Date | undefined {
    return this.accounts.get(userId)?.lastActive;
  }

  async getSettings(userId: string): Promise<RetentionSettings | undefined> {
    return this.accounts.get(userId)?.settings;
  }

  async setMonths(userId: string, months: RetentionMonths | null): Promise<boolean> {
    const account = this.accounts.get(userId);
    if (!account) return false;
    account.settings = { ...account.settings, months };
    return true;
  }

  async previewExpiring(userId: string): Promise<ExpiringData | undefined> {
    const account = this.accounts.get(userId);
    return account?.settings.months ? account.expiring : undefined;
  }

  async recordActivity(userId: string, now: Date, notBefore: Date): Promise<void> {
    const account = this.accounts.get(userId);
    if (account && (!account.lastActive || account.lastActive < notBefore)) account.lastActive = now;
  }

  async lastActivity(): Promise<ReadonlyMap<string, Date>> {
    return new Map([...this.accounts].flatMap(([userId, account]) => (account.lastActive ? [[userId, account.lastActive] as const] : [])));
  }

  async countInactive(before: Date): Promise<number> {
    return [...this.accounts.values()].filter((account) => account.lastActive !== undefined && account.lastActive < before).length;
  }
}
