import { describe, expect, it } from "vitest";
import { createGetVolunteerProfile, createSaveVolunteerProfile } from "@modules/volunteering/application/VolunteerProfile";
import { InMemoryVolunteerProfileRepository } from "@modules/volunteering/infrastructure/InMemoryVolunteerProfileRepository";

function setup() {
  const volunteerProfileRepository = new InMemoryVolunteerProfileRepository();
  const clock = { now: () => new Date("2026-12-19T10:00:00Z") };
  return { save: createSaveVolunteerProfile({ volunteerProfileRepository, clock }), get: createGetVolunteerProfile(volunteerProfileRepository) };
}

describe("Cómo quieres ayudar (RF-49, Voluntariado)", () => {
  it("guarda las causas (sin repetir, en el orden de la lista) y la forma de ayudar; cada persona ve solo lo suyo", async () => {
    const { save, get } = setup();
    expect(await get("ana")).toEqual({ ok: true, value: null });
    expect((await save({ userId: "ana", causes: ["nature", "animals", "nature"], way: "time" })).ok).toBe(true);
    expect((await save({ userId: "luis", causes: ["elderly"] })).ok).toBe(true);

    expect(await get("ana")).toEqual({ ok: true, value: { causes: ["animals", "nature"], way: "time" } });
    expect(await get("luis")).toEqual({ ok: true, value: { causes: ["elderly"] } });
  });

  it("rechaza causas o formas de ayudar que no existen", async () => {
    const { save } = setup();
    expect((await save({ userId: "ana", causes: ["politics" as never] })).ok).toBe(false);
    expect((await save({ userId: "ana", causes: [], way: "fame" as never })).ok).toBe(false);
  });
});
