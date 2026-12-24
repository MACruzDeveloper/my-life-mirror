import { describe, expect, it } from "vitest";
import { createGetFootprint, createSaveFootprint } from "@modules/volunteering/application/Footprint";
import { InMemoryFootprintRepository } from "@modules/volunteering/infrastructure/InMemoryFootprintRepository";

function setup() {
  const footprintRepository = new InMemoryFootprintRepository();
  const clock = { now: () => new Date("2026-12-19T10:00:00Z") };
  return { save: createSaveFootprint({ footprintRepository, clock }), get: createGetFootprint(footprintRepository) };
}

describe("Tu huella (RF-49, Voluntariado, fase 2)", () => {
  it("guarda lo que ya hace, lo que quiere empezar, la letra de su casa y la etiqueta de su coche; cada persona ve solo lo suyo", async () => {
    const { save, get } = setup();
    expect(await get("ana")).toEqual({ ok: true, value: null });
    expect((await save({ userId: "ana", doing: ["publicTransport", "separateWaste"], wanted: ["solarPanels"], homeRating: "G", carLabel: "b" })).ok).toBe(true);
    expect((await save({ userId: "luis", doing: [], wanted: [] })).ok).toBe(true);

    // En el orden del catálogo, sin repetidos.
    expect(await get("ana")).toEqual({ ok: true, value: { doing: ["separateWaste", "publicTransport"], wanted: ["solarPanels"], homeRating: "G", carLabel: "b" } });
    expect(await get("luis")).toEqual({ ok: true, value: { doing: [], wanted: [] } });
  });

  it("un hábito que ya hace no puede estar también en «quiero empezar»", async () => {
    const { save, get } = setup();
    await save({ userId: "ana", doing: ["shortShowers", "shortShowers"], wanted: ["shortShowers", "repairFirst"] });
    expect(await get("ana")).toEqual({ ok: true, value: { doing: ["shortShowers"], wanted: ["repairFirst"] } });
  });

  it("rechaza hábitos, letras o etiquetas que no existen", async () => {
    const { save } = setup();
    expect((await save({ userId: "ana", doing: ["flyPrivateJet"], wanted: [] })).ok).toBe(false);
    expect((await save({ userId: "ana", doing: [], wanted: [], homeRating: "H" as never })).ok).toBe(false);
    expect((await save({ userId: "ana", doing: [], wanted: [], carLabel: "gold" as never })).ok).toBe(false);
  });
});
