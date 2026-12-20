import { type Result, err, ok } from "#shared/domain/Result.js";
import type { Clock } from "#shared/domain/Clock.js";
import { type ConsentRequiredError, NotFoundError, ValidationError } from "#shared/domain/DomainError.js";
import type { CategoryCatalogRepository } from "#modules/categories/domain/CategoryCatalogRepository.js";
import type { CategoryRepository } from "#modules/categories/domain/CategoryRepository.js";
import { checkStorable } from "#modules/categories/application/checkStorable.js";
import { HEALTH_HABITS } from "../domain/HealthHabits.js";
import { type HabitCounter, type HabitCounterRepository, MAX_COUNTER_YEARS, MAX_DAILY_COST_CENTS, MAX_SLIPS, isCalendarDate, isoDay } from "../domain/HabitCounter.js";

/** Lo que ve la interfaz: el resumen (días, racha, ahorro) lo calcula ella con su fecha. */
export interface HabitCounterView {
  habitKey: string;
  startedOn: string;
  dailyCostCents?: number;
  slips: string[];
}

interface Dependencies {
  habitCounterRepository: HabitCounterRepository;
  categoryRepository: CategoryRepository;
  catalog: CategoryCatalogRepository;
  clock: Clock;
}

function toView({ habitKey, startedOn, dailyCostCents, slips }: HabitCounter): HabitCounterView {
  return { habitKey, startedOn, ...(dailyCostCents !== undefined ? { dailyCostCents } : {}), slips: [...slips] };
}

/** Hoy en el servidor, con un día de margen: la persona puede ir por delante en su zona horaria. */
function latestDay(clock: Clock): string {
  return isoDay(clock.now(), 1);
}

/** Caso de uso — RF-49 (Salud): los contadores de la persona, en el orden del catálogo. */
export function createListHabitCounters(habitCounterRepository: HabitCounterRepository) {
  return async function listHabitCounters(userId: string): Promise<Result<HabitCounterView[], never>> {
    const order = HEALTH_HABITS.map((habit) => habit.key);
    const counters = await habitCounterRepository.findByUserId(userId.trim());
    return ok(counters.sort((a, b) => order.indexOf(a.habitKey) - order.indexOf(b.habitKey)).map(toView));
  };
}

/** Caso de uso — RF-49 (Salud): empezar (o volver a empezar) un contador. Solo con Salud activa. */
export function createStartHabitCounter({ habitCounterRepository, categoryRepository, catalog, clock }: Dependencies) {
  return async function startHabitCounter(input: { userId: string; habitKey: string; startedOn: string; dailyCostCents?: number }): Promise<Result<HabitCounterView, ValidationError | NotFoundError | ConsentRequiredError>> {
    if (!HEALTH_HABITS.some((habit) => habit.key === input.habitKey && habit.kind === "change")) return err(new ValidationError("Unknown habit"));
    const earliest = `${clock.now().getUTCFullYear() - MAX_COUNTER_YEARS}-01-01`;
    if (!isCalendarDate(input.startedOn) || input.startedOn > latestDay(clock) || input.startedOn < earliest) return err(new ValidationError("Invalid start date"));
    const cost = input.dailyCostCents;
    if (cost !== undefined && (!Number.isInteger(cost) || cost < 0 || cost > MAX_DAILY_COST_CENTS)) return err(new ValidationError("Invalid daily cost"));
    const userId = input.userId.trim();
    const storable = await checkStorable({ categoryRepository, catalog }, userId, "salud");
    if (!storable.ok) return storable;
    const counter: HabitCounter = { userId, habitKey: input.habitKey, startedOn: input.startedOn, ...(cost !== undefined ? { dailyCostCents: cost } : {}), slips: [], updatedAt: clock.now() };
    await habitCounterRepository.save(counter);
    return ok(toView(counter));
  };
}

/** Caso de uso — RF-49 (Salud): apuntar una recaída (una por día, entre el inicio y hoy). No pone el contador a cero. */
export function createAddCounterSlip({ habitCounterRepository, categoryRepository, catalog, clock }: Dependencies) {
  return async function addCounterSlip(input: { userId: string; habitKey: string; on: string }): Promise<Result<HabitCounterView, ValidationError | NotFoundError | ConsentRequiredError>> {
    const userId = input.userId.trim();
    const storable = await checkStorable({ categoryRepository, catalog }, userId, "salud");
    if (!storable.ok) return storable;
    const counter = await habitCounterRepository.find(userId, input.habitKey);
    if (!counter) return err(new NotFoundError("Counter not found"));
    if (!isCalendarDate(input.on) || input.on < counter.startedOn || input.on > latestDay(clock)) return err(new ValidationError("Invalid slip date"));
    if (counter.slips.includes(input.on)) return ok(toView(counter));
    if (counter.slips.length >= MAX_SLIPS) return err(new ValidationError("Too many slips"));
    const next: HabitCounter = { ...counter, slips: [...counter.slips, input.on].sort(), updatedAt: clock.now() };
    await habitCounterRepository.save(next);
    return ok(toView(next));
  };
}

/** Caso de uso — RF-49 (Salud): quitar un contador. */
export function createDeleteHabitCounter(habitCounterRepository: HabitCounterRepository) {
  return async function deleteHabitCounter(input: { userId: string; habitKey: string }): Promise<Result<void, NotFoundError>> {
    return (await habitCounterRepository.delete(input.userId.trim(), input.habitKey)) ? ok(undefined) : err(new NotFoundError("Counter not found"));
  };
}
