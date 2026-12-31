import { describe, expect, it } from "vitest";
import { expiryHorizon, inactiveSince, isRetentionMonths } from "@modules/accounts/domain/DataRetention";

describe("caducidad de los datos (SEC-07)", () => {
  it("solo se puede elegir 3, 6 o 12 meses; «nunca» es vacío", () => {
    expect([3, 6, 12].every(isRetentionMonths)).toBe(true);
    expect([0, 1, 24, 6.5].some(isRetentionMonths)).toBe(false);
  });

  it("una cuenta es inactiva si no se usa desde hace 12 meses; a fin de mes, el último día que existe (como Postgres)", () => {
    expect(inactiveSince(new Date("2027-03-31T10:00:00Z")).toISOString()).toBe("2026-03-31T10:00:00.000Z");
    expect(inactiveSince(new Date("2028-02-29T10:00:00Z")).toISOString()).toBe("2027-02-28T10:00:00.000Z");
  });

  it("el aviso mira lo que se borrará en la próxima semana", () => {
    expect(expiryHorizon(new Date("2026-12-31T10:00:00Z")).toISOString()).toBe("2027-01-07T10:00:00.000Z");
  });
});
