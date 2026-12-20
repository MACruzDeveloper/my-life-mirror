import { describe, expect, it } from "vitest";
import { createAddFinanceEntry, createDeleteFinanceEntry, createListFinanceEntries, createUpdateFinanceEntry } from "@modules/finances/application/Finances";
import { MAX_FINANCE_ENTRIES } from "@modules/finances/domain/FinanceEntry";
import { InMemoryFinanceRepository } from "@modules/finances/infrastructure/InMemoryFinanceRepository";

function setup() {
  const financeRepository = new InMemoryFinanceRepository();
  const clock = { now: () => new Date("2026-12-15T10:00:00Z") };
  return {
    financeRepository,
    add: createAddFinanceEntry({ financeRepository, clock }),
    update: createUpdateFinanceEntry(financeRepository),
    list: createListFinanceEntries(financeRepository),
    remove: createDeleteFinanceEntry(financeRepository),
  };
}

describe("Tu dinero (RF-49, Finanzas)", () => {
  it("guarda cada tipo con sus datos (lo que no le toca no se guarda) y cada persona ve solo los suyos", async () => {
    const { add, list } = setup();
    await add({ userId: "ana", kind: "income", name: " Salario ", amountCents: 200_000, period: "monthly", monthlyPaymentCents: 5 });
    await add({ userId: "ana", kind: "debt", name: "Hipoteca", amountCents: 9_000_000, monthlyPaymentCents: 50_000, period: "monthly" });
    await add({ userId: "ana", kind: "goal", name: "Viaje", amountCents: 300_000, savedCents: 50_000, dueOn: "2027-08-01" });
    await add({ userId: "luis", kind: "asset", name: "Ahorros", amountCents: 1_000 });

    const listed = await list("ana");

    expect(listed.ok && listed.value).toEqual([
      { id: expect.any(String), kind: "income", name: "Salario", amountCents: 200_000, period: "monthly" },
      { id: expect.any(String), kind: "debt", name: "Hipoteca", amountCents: 9_000_000, monthlyPaymentCents: 50_000 },
      { id: expect.any(String), kind: "goal", name: "Viaje", amountCents: 300_000, savedCents: 50_000, dueOn: "2027-08-01" },
    ]);
  });

  it("rechaza lo que no tiene sentido: sin periodo en un ingreso o un gasto, cantidades negativas, con decimales de céntimo o enormes, fechas que no existen; y tiene un tope", async () => {
    const { add, financeRepository } = setup();
    for (const input of [
      { kind: "salary", name: "x", amountCents: 1 },
      { kind: "expense", name: "Luz", amountCents: 5000 },
      { kind: "expense", name: "Luz", amountCents: -1, period: "monthly" },
      { kind: "expense", name: "Luz", amountCents: 10.5, period: "monthly" },
      { kind: "asset", name: "Casa", amountCents: 1e15 },
      { kind: "asset", name: "  ", amountCents: 1 },
      { kind: "goal", name: "Viaje", amountCents: 1, dueOn: "2027-02-30" },
    ]) {
      expect((await add({ userId: "ana", ...input })).ok, JSON.stringify(input)).toBe(false);
    }
    for (let index = 0; index < MAX_FINANCE_ENTRIES; index++) await financeRepository.save({ id: `e${index}`, userId: "ana", kind: "asset", name: "x", amountCents: 1, createdAt: new Date() });
    expect((await add({ userId: "ana", kind: "asset", name: "Uno más", amountCents: 1 })).ok).toBe(false);
  });

  it("solo se cambian y se borran los propios", async () => {
    const { add, update, remove, list } = setup();
    const added = await add({ userId: "ana", kind: "expense", name: "Netflix", amountCents: 1299, period: "monthly" });
    const id = added.ok ? added.value.id : "";

    const foreign = await update({ userId: "luis", id, kind: "expense", name: "Netflix", amountCents: 0, period: "monthly" });
    expect(!foreign.ok && foreign.error.code).toBe("NOT_FOUND");
    expect((await remove({ userId: "luis", id })).ok).toBe(false);

    const updated = await update({ userId: "ana", id, kind: "expense", name: "Netflix", amountCents: 1799, period: "monthly" });
    expect(updated.ok && updated.value.amountCents).toBe(1799);
    expect((await remove({ userId: "ana", id })).ok).toBe(true);
    const listed = await list("ana");
    expect(listed.ok && listed.value).toEqual([]);
  });
});
