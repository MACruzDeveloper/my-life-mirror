import { describe, expect, it } from "vitest";
import { retentionNotices } from "@modules/panel/domain/retentionNotices";

const NOW = new Date("2026-12-31T10:00:00Z");
const expiring = { notes: 4, experiences: 2, decisions: 0, before: new Date("2026-01-07T10:00:00Z"), firstOn: new Date("2027-01-03T03:30:00Z") };

describe("avisos de la caducidad en la campana (SEC-07)", () => {
  it("una semana antes, cuánto se borrará, hasta qué día y de antes de cuándo; el id cambia solo cuando llega lo siguiente", () => {
    expect(retentionNotices({ settings: { months: 12 }, expiring, now: NOW })).toEqual([
      { kind: "expiry", id: "expiry:2027-01-03", notes: 4, experiences: 2, decisions: 0, until: "2027-01-07", before: "2026-01-07", link: "/perfil/datos" },
    ]);
  });

  it("sin nada que caducar, o con el plazo en «nunca», ningún aviso", () => {
    expect(retentionNotices({ settings: { months: 12 }, now: NOW })).toEqual([]);
    expect(retentionNotices({ settings: { months: 12 }, expiring: { ...expiring, notes: 0, experiences: 0 }, now: NOW })).toEqual([]);
    expect(retentionNotices({ settings: { months: null }, expiring, now: NOW })).toEqual([]);
    expect(retentionNotices({ now: NOW })).toEqual([]);
  });

  it("a una cuenta que ya existía le cuenta el plazo nuevo hasta su primer borrado", () => {
    const graceUntil = new Date("2027-01-30T00:00:00Z");

    expect(retentionNotices({ settings: { months: 12, graceUntil }, now: NOW })).toEqual([{ kind: "retention", id: "retention:intro", months: 12, from: "2027-01-30", link: "/perfil/datos" }]);
    expect(retentionNotices({ settings: { months: 12, graceUntil }, now: new Date("2027-01-30T00:00:00Z") })).toEqual([]);
    expect(retentionNotices({ settings: { months: null, graceUntil }, now: NOW })).toEqual([]);
  });

  it("al administrador, cuántas cuentas llevan 12 meses sin actividad, con el enlace al panel", () => {
    expect(retentionNotices({ now: NOW, inactiveAccounts: 3 })).toEqual([{ kind: "inactive", id: "inactive:3", count: 3, link: "/admin" }]);
    expect(retentionNotices({ now: NOW, inactiveAccounts: 0 })).toEqual([]);
  });
});
