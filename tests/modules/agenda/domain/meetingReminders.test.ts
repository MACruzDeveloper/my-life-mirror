import { describe, expect, it } from "vitest";
import { meetingStatus } from "@modules/agenda/domain/meetingReminders";
import type { FavoriteDto } from "@modules/agenda/ui/favoriteQueries";

const TODAY = "2026-12-13";
const marta: FavoriteDto = { id: "f1", kind: "person", categoryKey: "vidaSocial", name: "Ana", everyDays: 30, lastMetOn: "2026-11-20", addedOn: "2026-10-01" };
const event = (title: string, day: string) => ({ id: title, title, day });

describe("cuándo recordar que apetecía verse (RF-49)", () => {
  it("desde una semana antes de que se cumpla el tiempo elegido, si no hay nada en el calendario", () => {
    // Se vieron el 20 de noviembre: toca hacia el 20 de diciembre, y se recuerda desde el 13.
    expect(meetingStatus(marta, [], TODAY)).toMatchObject({ remind: true, dueOn: "2026-12-20" });
    expect(meetingStatus(marta, [], "2026-12-12").remind).toBe(false);
  });

  it("no, si ya hay un plan con su nombre, lo escriba como lo escriba; otra palabra que lo contiene no cuenta", () => {
    expect(meetingStatus(marta, [event("Cena con ANA", "2026-12-18")], TODAY)).toMatchObject({ remind: false, plannedFor: "2026-12-18" });
    expect(meetingStatus(marta, [event("Escapada de fin de semana", "2026-12-18")], TODAY).remind).toBe(true);
  });

  it("un plan que ya pasó cuenta como haberse visto; si nunca se han visto, cuenta desde que se añadió", () => {
    expect(meetingStatus(marta, [event("Café con Ana", "2026-12-10")], TODAY).remind).toBe(false);
    expect(meetingStatus({ ...marta, lastMetOn: undefined, addedOn: "2026-12-13" }, [], TODAY)).toMatchObject({ remind: false, dueOn: "2027-01-12" });
  });

  it("con poca frecuencia de margen se recuerda más cerca (cada semana, dos días antes), y sin frecuencia, nunca", () => {
    const weekly: FavoriteDto = { ...marta, everyDays: 7, lastMetOn: TODAY };
    expect(meetingStatus(weekly, [], "2026-12-17").remind).toBe(false);
    expect(meetingStatus(weekly, [], "2026-12-18").remind).toBe(true);
    expect(meetingStatus({ ...marta, everyDays: undefined }, [], "2027-12-13").remind).toBe(false);
  });
});
