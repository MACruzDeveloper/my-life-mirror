import { randomUUID } from "node:crypto";
import { type Result, err, ok } from "#shared/domain/Result.js";
import type { Clock } from "#shared/domain/Clock.js";
import { NotFoundError, ValidationError } from "#shared/domain/DomainError.js";
import { MAX_FINANCE_ENTRIES, MAX_FINANCE_NAME_LENGTH, type FinanceEntry, type FinanceRepository, isFinanceKind, isFinancePeriod, isValidAmount, isValidDueDate } from "../domain/FinanceEntry.js";

export interface FinanceEntryInput {
  userId: string;
  kind: string;
  name: string;
  amountCents: number;
  period?: string;
  monthlyPaymentCents?: number;
  savedCents?: number;
  dueOn?: string;
}

/** Lo que ve la interfaz: sin el usuario ni la fecha de alta. */
export type FinanceEntryView = Omit<FinanceEntry, "userId" | "createdAt">;

function toView({ id, kind, name, amountCents, period, monthlyPaymentCents, savedCents, dueOn }: FinanceEntry): FinanceEntryView {
  return {
    id,
    kind,
    name,
    amountCents,
    ...(period !== undefined ? { period } : {}),
    ...(monthlyPaymentCents !== undefined ? { monthlyPaymentCents } : {}),
    ...(savedCents !== undefined ? { savedCents } : {}),
    ...(dueOn !== undefined ? { dueOn } : {}),
  };
}

type EntryFields = Omit<FinanceEntry, "id" | "userId" | "createdAt">;

/** Valida la fila y se queda solo con los campos de su tipo (una cuota en un ingreso no se guarda). */
function toFields(input: FinanceEntryInput): Result<EntryFields, ValidationError> {
  const name = input.name.trim();
  if (!isFinanceKind(input.kind)) return err(new ValidationError("Unknown kind"));
  if (name.length === 0 || name.length > MAX_FINANCE_NAME_LENGTH) return err(new ValidationError(`Name must be 1-${MAX_FINANCE_NAME_LENGTH} characters`));
  const amounts = [input.amountCents, input.monthlyPaymentCents, input.savedCents].filter((amount) => amount !== undefined);
  if (!amounts.every(isValidAmount)) return err(new ValidationError("Amounts must be whole cents within range"));
  const base = { kind: input.kind, name, amountCents: input.amountCents };

  switch (input.kind) {
    case "income":
    case "expense":
      if (input.period === undefined || !isFinancePeriod(input.period)) return err(new ValidationError("Income and expenses need a period"));
      return ok({ ...base, period: input.period });
    case "debt":
      return ok({ ...base, ...(input.monthlyPaymentCents !== undefined ? { monthlyPaymentCents: input.monthlyPaymentCents } : {}) });
    case "goal":
      if (input.dueOn !== undefined && !isValidDueDate(input.dueOn)) return err(new ValidationError("Invalid date"));
      return ok({ ...base, ...(input.savedCents !== undefined ? { savedCents: input.savedCents } : {}), ...(input.dueOn !== undefined ? { dueOn: input.dueOn } : {}) });
    case "asset":
      return ok(base);
  }
}

/** Caso de uso — RF-49 (Finanzas): añadir una fila a "Tu dinero". */
export function createAddFinanceEntry({ financeRepository, clock }: { financeRepository: FinanceRepository; clock: Clock }) {
  return async function addFinanceEntry(input: FinanceEntryInput): Promise<Result<FinanceEntryView, ValidationError>> {
    const userId = input.userId.trim();
    const fields = toFields(input);
    if (!fields.ok) return fields;
    if ((await financeRepository.findByUserId(userId)).length >= MAX_FINANCE_ENTRIES) return err(new ValidationError("Too many entries"));

    const entry: FinanceEntry = { id: randomUUID(), userId, ...fields.value, createdAt: clock.now() };
    await financeRepository.save(entry);
    return ok(toView(entry));
  };
}

/** Caso de uso — RF-49 (Finanzas): cambiar una fila propia (la fila entera, con su tipo). */
export function createUpdateFinanceEntry(financeRepository: FinanceRepository) {
  return async function updateFinanceEntry(input: FinanceEntryInput & { id: string }): Promise<Result<FinanceEntryView, ValidationError | NotFoundError>> {
    const userId = input.userId.trim();
    const fields = toFields(input);
    if (!fields.ok) return fields;
    const current = (await financeRepository.findByUserId(userId)).find((entry) => entry.id === input.id.trim());
    if (!current) return err(new NotFoundError("Entry not found"));

    const entry: FinanceEntry = { id: current.id, userId, ...fields.value, createdAt: current.createdAt };
    await financeRepository.save(entry);
    return ok(toView(entry));
  };
}

/** Caso de uso — RF-49 (Finanzas): todas las filas, en el orden en que se añadieron. */
export function createListFinanceEntries(financeRepository: FinanceRepository) {
  return async function listFinanceEntries(userId: string): Promise<Result<FinanceEntryView[], never>> {
    const entries = await financeRepository.findByUserId(userId.trim());
    return ok(entries.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()).map(toView));
  };
}

/** Caso de uso — RF-49 (Finanzas): borrar una fila propia. */
export function createDeleteFinanceEntry(financeRepository: FinanceRepository) {
  return async function deleteFinanceEntry(input: { userId: string; id: string }): Promise<Result<void, NotFoundError>> {
    const deleted = await financeRepository.delete(input.userId.trim(), input.id.trim());
    return deleted ? ok(undefined) : err(new NotFoundError("Entry not found"));
  };
}
