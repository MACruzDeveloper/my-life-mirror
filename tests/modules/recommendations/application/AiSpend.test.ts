import { describe, expect, it } from "vitest";
import type { Clock } from "@shared/domain/Clock";
import { createAiSpend } from "@modules/recommendations/application/AiSpend";
import { InMemoryAiSpendRepository } from "@modules/recommendations/infrastructure/InMemoryAiSpendRepository";

const clock: Clock = { now: () => new Date("2026-12-26T12:00:00Z") };
const admin = { rol: "admin" };
const user = { rol: "usuario" };

async function setup() {
  const repository = new InMemoryAiSpendRepository();
  await repository.record({ label: "writer", model: "claude-haiku-5-5", inputTokens: 900, outputTokens: 200, cacheReadTokens: 0, cacheWriteTokens: 0, costUsd: 0.25, createdAt: new Date("2026-12-26T11:00:00Z") });
  return { repository, aiSpend: createAiSpend({ repository, clock }) };
}

describe("AiSpend (ADM-07)", () => {
  it("solo admin ve el gasto y apunta o borra saldos", async () => {
    const { aiSpend } = await setup();

    expect(await aiSpend.summary(user)).toMatchObject({ ok: false, error: { code: "FORBIDDEN" } });
    expect(await aiSpend.addBalanceCheck(user, { balanceUsd: 5 })).toMatchObject({ ok: false, error: { code: "FORBIDDEN" } });
    expect(await aiSpend.deleteBalanceCheck(user, "x")).toMatchObject({ ok: false, error: { code: "FORBIDDEN" } });
  });

  it("apuntar el saldo de la consola: lo gastado después se resta de él; se puede borrar un apunte equivocado", async () => {
    const { aiSpend, repository } = await setup();

    const added = await aiSpend.addBalanceCheck(admin, { balanceUsd: 5 });
    if (!added.ok) throw new Error("no se apuntó");
    await repository.record({ label: "reviewer", model: "claude-haiku-5-5", inputTokens: 900, outputTokens: 50, cacheReadTokens: 0, cacheWriteTokens: 0, costUsd: 0.5, createdAt: new Date("2026-12-26T13:00:00Z") });
    const summary = await aiSpend.summary(admin);

    expect(summary.ok && summary.value.month.totalUsd).toBeCloseTo(0.75, 10);
    expect(summary.ok && summary.value.balance).toMatchObject({ checkedUsd: 5, spentSinceUsd: 0.5, estimatedUsd: 4.5, low: false });

    expect(await aiSpend.deleteBalanceCheck(admin, added.value.id)).toMatchObject({ ok: true });
    const after = await aiSpend.summary(admin);
    expect(after.ok && after.value.balance).toBeUndefined();
    expect(await aiSpend.deleteBalanceCheck(admin, added.value.id)).toMatchObject({ ok: false, error: { code: "NOT_FOUND" } });
  });

  it("un saldo que no es un importe razonable se rechaza", async () => {
    const { aiSpend } = await setup();

    for (const balanceUsd of [-1, Number.NaN, 1_000_000]) {
      expect(await aiSpend.addBalanceCheck(admin, { balanceUsd })).toMatchObject({ ok: false, error: { code: "VALIDATION_ERROR" } });
    }
  });
});
