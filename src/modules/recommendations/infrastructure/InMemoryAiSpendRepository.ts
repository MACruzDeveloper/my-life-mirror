import type { AiCallCost, AiSpendRepository, BalanceCheck } from "../domain/aiSpend.js";

/** Para los tests (ADM-07). En la app, Supabase: lo escribe una función y lo lee otra. */
export class InMemoryAiSpendRepository implements AiSpendRepository {
  private readonly calls: AiCallCost[] = [];
  private checks: BalanceCheck[] = [];

  async record(call: AiCallCost): Promise<void> {
    this.calls.push(call);
  }

  async callsSince(from: Date): Promise<AiCallCost[]> {
    return this.calls.filter((call) => call.createdAt >= from);
  }

  async listBalanceChecks(): Promise<BalanceCheck[]> {
    return [...this.checks].sort((a, b) => b.checkedAt.getTime() - a.checkedAt.getTime());
  }

  async addBalanceCheck(check: BalanceCheck): Promise<void> {
    this.checks.push(check);
  }

  async deleteBalanceCheck(id: string): Promise<boolean> {
    const before = this.checks.length;
    this.checks = this.checks.filter((check) => check.id !== id);
    return this.checks.length < before;
  }
}
