import { describe, expect, it } from "vitest";
import { createGetSportProfile, createSaveSportProfile } from "@modules/sport/application/SportProfile";
import { InMemorySportProfileRepository } from "@modules/sport/infrastructure/InMemorySportProfileRepository";

function setup() {
  const sportProfileRepository = new InMemorySportProfileRepository();
  const clock = { now: () => new Date("2026-12-16T10:00:00Z") };
  return { save: createSaveSportProfile({ sportProfileRepository, clock }), get: createGetSportProfile(sportProfileRepository) };
}

describe("Tu punto de partida (RF-49, Deporte)", () => {
  it("guarda las respuestas, las cambia y cada persona ve solo las suyas; sin responder, no hay nada", async () => {
    const { save, get } = setup();
    expect(await get("ana")).toEqual({ ok: true, value: null });
    await save({ userId: "ana", current: "none", daysPerWeek: 2, company: "any", intensity: "gentle" });
    await save({ userId: "ana", current: "sometimes", daysPerWeek: 2, company: "group", intensity: "gentle" });

    expect(await get("ana")).toEqual({ ok: true, value: { current: "sometimes", daysPerWeek: 2, company: "group", intensity: "gentle" } });
    expect(await get("luis")).toEqual({ ok: true, value: null });
  });

  it("rechaza respuestas que no están en la lista", async () => {
    const { save } = setup();
    for (const input of [
      { current: "always", daysPerWeek: 2, company: "any", intensity: "gentle" },
      { current: "none", daysPerWeek: 0, company: "any", intensity: "gentle" },
      { current: "none", daysPerWeek: 2.5, company: "any", intensity: "gentle" },
      { current: "none", daysPerWeek: 2, company: "team", intensity: "gentle" },
      { current: "none", daysPerWeek: 2, company: "any", intensity: "extreme" },
    ]) {
      expect((await save({ userId: "ana", ...input })).ok, JSON.stringify(input)).toBe(false);
    }
  });
});
