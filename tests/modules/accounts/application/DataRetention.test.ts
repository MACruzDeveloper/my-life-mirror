import { describe, expect, it } from "vitest";
import { createGetDataRetention, createRecordActivity, createSetDataRetention } from "@modules/accounts/application/DataRetention";
import { InMemoryDataRetentionRepository } from "@modules/accounts/infrastructure/InMemoryDataRetentionRepository";
import { NotFoundError, ValidationError } from "@shared/domain/DomainError";

function scenario() {
  const repository = new InMemoryDataRetentionRepository();
  repository.addAccount("u1");
  let now = new Date("2026-12-31T10:00:00Z");
  const clock = { now: () => now };
  return {
    repository,
    getRetention: createGetDataRetention(repository),
    setRetention: createSetDataRetention(repository),
    recordActivity: createRecordActivity({ dataRetentionRepository: repository, clock }),
    advance: (hours: number) => (now = new Date(now.getTime() + hours * 3_600_000)),
  };
}

describe("el plazo de caducidad de cada persona (SEC-07)", () => {
  it("por defecto, 12 meses; se puede cambiar a 3 o 6, o a «nunca»", async () => {
    const { getRetention, setRetention } = scenario();

    expect(await getRetention("u1")).toEqual({ ok: true, value: { months: 12 } });
    for (const months of [3, 6, null] as const) {
      expect((await setRetention({ userId: "u1", months })).ok).toBe(true);
      expect(await getRetention("u1")).toEqual({ ok: true, value: { months } });
    }
  });

  it("otro plazo no vale, y sin cuenta no hay plazo que leer ni cambiar", async () => {
    const { setRetention, getRetention } = scenario();

    const invalid = await setRetention({ userId: "u1", months: 24 as never });
    expect(!invalid.ok && invalid.error).toBeInstanceOf(ValidationError);
    expect(await getRetention("u1")).toEqual({ ok: true, value: { months: 12 } });

    const missing = await setRetention({ userId: "nadie", months: 6 });
    expect(!missing.ok && missing.error).toBeInstanceOf(NotFoundError);
    const read = await getRetention("nadie");
    expect(!read.ok && read.error).toBeInstanceOf(NotFoundError);
  });
});

describe("la última actividad de una cuenta (SEC-07)", () => {
  it("se apunta al comprobar la sesión, como mucho una vez al día", async () => {
    const { repository, recordActivity, advance } = scenario();

    await recordActivity("u1");
    const first = repository.lastActiveOf("u1");
    advance(20);
    await recordActivity("u1");
    expect(repository.lastActiveOf("u1")).toEqual(first);
    advance(5);
    await recordActivity("u1");
    expect(repository.lastActiveOf("u1")).toEqual(new Date("2027-01-01T11:00:00Z"));
  });
});
