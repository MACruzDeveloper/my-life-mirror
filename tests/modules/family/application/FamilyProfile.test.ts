import { describe, expect, it } from "vitest";
import { createGetFamilyProfile, createSaveFamilyProfile } from "@modules/family/application/FamilyProfile";
import { InMemoryFamilyProfileRepository } from "@modules/family/infrastructure/InMemoryFamilyProfileRepository";

function setup() {
  const familyProfileRepository = new InMemoryFamilyProfileRepository();
  const clock = { now: () => new Date("2026-12-18T10:00:00Z") };
  return { save: createSaveFamilyProfile({ familyProfileRepository, clock }), get: createGetFamilyProfile(familyProfileRepository) };
}

describe("Tu familia (RF-49, Familia)", () => {
  it("guarda hijos, sus edades por tramos y las mascotas; cada persona ve solo lo suyo", async () => {
    const { save, get } = setup();
    expect(await get("ana")).toEqual({ ok: true, value: null });
    expect((await save({ userId: "ana", children: "yes", childAges: ["teen", "baby"], pets: ["dog"] })).ok).toBe(true);
    expect((await save({ userId: "luis", pets: ["cat"] })).ok).toBe(true);

    expect(await get("ana")).toEqual({ ok: true, value: { children: "yes", childAges: ["baby", "teen"], pets: ["dog"] } });
    expect(await get("luis")).toEqual({ ok: true, value: { childAges: [], pets: ["cat"] } });
  });

  it("las edades solo se guardan con hijos: cambiar a «No» las borra; los repetidos cuentan una vez", async () => {
    const { save, get } = setup();
    await save({ userId: "ana", children: "yes", childAges: ["child", "child"], pets: ["dog", "dog"] });
    expect(await get("ana")).toEqual({ ok: true, value: { children: "yes", childAges: ["child"], pets: ["dog"] } });
    await save({ userId: "ana", children: "no", childAges: ["child"], pets: [] });
    expect(await get("ana")).toEqual({ ok: true, value: { children: "no", childAges: [], pets: [] } });
  });

  it("rechaza respuestas, tramos o mascotas que no existen", async () => {
    const { save } = setup();
    expect((await save({ userId: "ana", children: "maybe" as never, childAges: [], pets: [] })).ok).toBe(false);
    expect((await save({ userId: "ana", children: "yes", childAges: ["newborn" as never], pets: [] })).ok).toBe(false);
    expect((await save({ userId: "ana", childAges: [], pets: ["dragon" as never] })).ok).toBe(false);
  });
});
