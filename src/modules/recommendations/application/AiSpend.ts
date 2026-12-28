import { randomUUID } from "node:crypto";
import { type Result, err, ok } from "#shared/domain/Result.js";
import { type Actor, requireAdmin } from "#shared/domain/Actor.js";
import type { Clock } from "#shared/domain/Clock.js";
import { type ForbiddenError, NotFoundError, ValidationError } from "#shared/domain/DomainError.js";
import { type AiSpendRepository, type AiSpendSummary, type BalanceCheck, MAX_BALANCE_USD, monthStart, summarizeAiSpend } from "../domain/aiSpend.js";

/**
 * Caso de uso — ADM-07 (ver la historia). El gasto de la IA del mes y el saldo estimado:
 * el último que el administrador apuntó de la consola, menos lo gastado desde entonces.
 * Todo solo para admin.
 */
export function createAiSpend({ repository, clock }: { repository: AiSpendRepository; clock: Clock }) {
  return {
    async summary(actor: Actor): Promise<Result<AiSpendSummary, ForbiddenError>> {
      const allowed = requireAdmin(actor);
      if (!allowed.ok) return allowed;
      const now = clock.now();
      const checks = await repository.listBalanceChecks();
      const from = new Date(Math.min(monthStart(now).getTime(), ...checks.map((check) => check.checkedAt.getTime())));
      return ok(summarizeAiSpend(await repository.callsSince(from), checks, now));
    },

    async addBalanceCheck(actor: Actor, input: { balanceUsd: number }): Promise<Result<BalanceCheck, ForbiddenError | ValidationError>> {
      const allowed = requireAdmin(actor);
      if (!allowed.ok) return allowed;
      if (!Number.isFinite(input.balanceUsd) || input.balanceUsd < 0 || input.balanceUsd > MAX_BALANCE_USD) {
        return err(new ValidationError(`Balance must be 0-${MAX_BALANCE_USD} USD`));
      }
      const check: BalanceCheck = { id: randomUUID(), balanceUsd: input.balanceUsd, checkedAt: clock.now() };
      await repository.addBalanceCheck(check);
      return ok(check);
    },

    async deleteBalanceCheck(actor: Actor, id: string): Promise<Result<void, ForbiddenError | NotFoundError>> {
      const allowed = requireAdmin(actor);
      if (!allowed.ok) return allowed;
      return (await repository.deleteBalanceCheck(id)) ? ok(undefined) : err(new NotFoundError("Balance check not found"));
    },
  };
}
