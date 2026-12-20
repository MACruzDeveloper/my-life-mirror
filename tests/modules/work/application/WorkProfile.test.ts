import { describe, expect, it } from "vitest";
import { createGetWorkProfile, createSaveWorkProfile } from "@modules/work/application/WorkProfile";
import { InMemoryWorkProfileRepository } from "@modules/work/infrastructure/InMemoryWorkProfileRepository";

function setup() {
  const workProfileRepository = new InMemoryWorkProfileRepository();
  const clock = { now: () => new Date("2026-12-20T10:00:00Z") };
  return { save: createSaveWorkProfile({ workProfileRepository, clock }), get: createGetWorkProfile(workProfileRepository) };
}

describe("Trabajo (RF-49): situación, dónde te ves y trabajo soñado", () => {
  it("sin responder, nada; guarda situación, plazos con dirección y nota (recortada) y trabajo soñado; cada persona ve lo suyo", async () => {
    const { save, get } = setup();
    expect(await get("ana")).toEqual({ ok: true, value: null });
    const saved = await save({ userId: "ana", status: "employed", future: { five: { direction: "grow", note: "  Llevar un equipo  " }, twenty: { direction: "lessWork" } }, dreamJob: "diplomat" });
    expect(saved.ok).toBe(true);
    await save({ userId: "luis", future: {} });
    expect(await get("ana")).toEqual({ ok: true, value: { status: "employed", future: { five: { direction: "grow", note: "Llevar un equipo" }, twenty: { direction: "lessWork" } }, dreamJob: "diplomat" } });
    expect(await get("luis")).toEqual({ ok: true, value: { future: {} } });
  });

  it("una nota vacía no se guarda, y un plazo sin dirección ni nota desaparece", async () => {
    const { save, get } = setup();
    await save({ userId: "ana", future: { ten: { note: "   " }, five: { note: "Vivir junto al mar" } } });
    expect(await get("ana")).toEqual({ ok: true, value: { future: { five: { note: "Vivir junto al mar" } } } });
  });

  it("rechaza situaciones, plazos, direcciones y trabajos que no están en la lista, y notas demasiado largas", async () => {
    const { save } = setup();
    for (const input of [
      { status: "boss" as never, future: {} },
      { future: { fifty: { direction: "grow" } } as never },
      { future: { five: { direction: "rich" as never } } },
      { future: { five: { note: "x".repeat(121) } } },
      { future: {}, dreamJob: "king" },
    ])
      expect((await save({ userId: "ana", ...input })).ok, JSON.stringify(input)).toBe(false);
  });
});
