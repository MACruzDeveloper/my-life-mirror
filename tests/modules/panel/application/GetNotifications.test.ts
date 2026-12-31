import { describe, expect, it } from "vitest";
import { ok } from "@shared/domain/Result";
import { buildNotifications, createGetNotifications } from "@modules/panel/application/GetNotifications";

const CATEGORIES = { c1: { catalogId: "k-social", name: "Vida social" }, c2: { catalogId: "k-family", name: "Familia" }, c3: { name: "Mi huerto" } };
const TODAY = "2026-10-14";
const NOW = new Date("2026-10-14T10:00:00Z");
const base = { today: TODAY, now: NOW, categories: CATEGORIES, events: [], reactions: [], latestScores: [] };

describe("avisos de la campana, calculados en el servidor", () => {
  it("reúne los avisos de la app: tras un evento, ideas con fecha que ha llegado y categorías sin revisar, con la categoría por su id del catálogo (el nombre lo pone la interfaz en su idioma)", () => {
    const items = buildNotifications({
      ...base,
      events: [
        { id: "e1", title: "Boda de Marta", day: "2026-10-10", categoryIds: ["c1", "c2"] },
        { id: "e2", title: "Sin categoría", day: "2026-10-10", categoryIds: [] },
        { id: "e3", title: "Mañana", day: "2026-10-15", categoryIds: ["c1"] },
      ],
      reactions: [
        { categoryId: "c3", templateKey: "economia.2", reaction: "saved", plannedFor: "2026-10-14" },
        { categoryId: "c3", templateKey: "economia.3", reaction: "saved", plannedFor: "2026-10-20" },
        { categoryId: "c3", templateKey: "economia.4", reaction: "saved" },
      ],
      latestScores: [
        { categoryId: "c2", categoryName: "Familia", score: 6, recordedAt: new Date("2026-08-01T10:00:00Z") },
        { categoryId: "c1", categoryName: "Vida social", score: 7, recordedAt: new Date("2026-10-01T10:00:00Z") },
      ],
    });

    // Los ids no cambian respecto a cuando se calculaban en el navegador: lo ya visto sigue visto.
    expect(items.map((item) => [item.kind, item.id])).toEqual([
      ["event", "event:e1"],
      ["idea", "idea:c3:economia.2"],
      ["stale", "stale:c2:2026-08-01T10:00:00.000Z"],
    ]);
    expect(items[0]).toMatchObject({ eventId: "e1", title: "Boda de Marta", categories: [CATEGORIES.c1, CATEGORIES.c2], link: "/perfil/entrevista" });
    expect(items[1]).toMatchObject({ category: CATEGORIES.c3, day: "2026-10-14", link: "/inicio" });
    expect(items[2]).toMatchObject({ category: CATEGORIES.c2, weeks: 10, link: "/perfil/entrevista" });
  });

  it("si el perfil está sin completar (sin avatar, profesión ni aficiones), o no hay perfil, invita a completarlo, el primero", () => {
    expect(buildNotifications({ ...base, profile: {} }).map((item) => [item.kind, item.link])).toEqual([["profile", "/perfil"]]);
    expect(buildNotifications({ ...base, profile: null }).map((item) => item.kind)).toEqual(["profile"]);
    expect(buildNotifications({ ...base, profile: { avatarKey: "roundGlasses" } })).toEqual([]);
    expect(buildNotifications({ ...base, profile: { hobbies: ["deporte"] } })).toEqual([]);
  });

  it("recuerda quedar con un contacto cuando se acerca el tiempo elegido y no hay nada apuntado", () => {
    const favorites = [{ id: "f1", kind: "person" as const, name: "Marta", everyDays: 30, lastMetOn: "2026-09-20", addedOn: "2026-09-01" }];

    expect(buildNotifications({ ...base, favorites })).toEqual([{ kind: "meet", id: "meet:f1:2026-10-20", name: "Marta", everyDays: 30, link: "/categorias/vidaSocial#contactos" }]);
    expect(buildNotifications({ ...base, favorites, events: [{ id: "e1", title: "Cine con Marta", day: "2026-10-18" }] })).toEqual([]);
  });

  it("avisa de las fechas importantes desde una semana antes hasta el mismo día, una vez cada año", () => {
    const importantDates = [
      { id: "d1", title: "Abuela", kind: "birthday" as const, month: 10, day: 14 },
      { id: "d2", title: "Toby", kind: "pet" as const, month: 10, day: 21 },
      { id: "d3", title: "Boda de Marta y Luis", kind: "anniversary" as const, month: 10, day: 22 },
      { id: "d4", title: "Papá", kind: "remembrance" as const, month: 10, day: 13 },
    ];

    expect(buildNotifications({ ...base, importantDates })).toEqual([
      { kind: "date", id: "date:d1:2026-10-14", title: "Abuela", dateKind: "birthday", daysUntil: 0, link: "/categorias/familia#fechas" },
      { kind: "date", id: "date:d2:2026-10-21", title: "Toby", dateKind: "pet", daysUntil: 7, link: "/categorias/familia#fechas" },
    ]);
  });

  it("pide revisar una decisión desde su día y hasta que se revisa; si se aplaza, es un aviso nuevo (RF-51)", () => {
    const decisions = [
      { id: "dc1", title: "Ir al concierto", reviewOn: "2026-10-14" },
      { id: "dc2", title: "Apuntarme al curso", reviewOn: "2026-10-15" },
      { id: "dc3", title: "Cambiar de piso", reviewOn: "2026-10-01", outcome: "good" },
    ];

    expect(buildNotifications({ ...base, decisions })).toEqual([{ kind: "decision", id: "decision:dc1:2026-10-14", title: "Ir al concierto", link: "/perfil/resultados#decisiones" }]);
  });
});

describe("GetNotifications (una sola llamada para la campana)", () => {
  // Las fuentes, como los casos de uso que ya listan cada cosa; solo responden a "u1".
  const only = <T>(rows: T[]) => async (userId: string) => ok(userId === "u1" ? rows : []);
  const sources = {
    listEvents: only([{ id: "e1", title: "Boda", day: "2026-10-13", categoryIds: ["c1"] }]),
    listFavorites: only([]),
    listImportantDates: only([{ id: "d1", title: "Abuela", kind: "birthday" as const, month: 10, day: 15 }]),
    listIdeaReactions: only([]),
    listDecisions: only([{ id: "dc1", title: "Ir al concierto", reviewOn: "2026-10-15" }]),
    getLatestScores: only([]),
    findCategories: async (userId: string) => (userId === "u1" ? [{ id: "c1", catalogId: "k-social", name: "Vida social" }] : []),
    getProfile: async (userId: string) => ok(userId === "u1" ? { avatarKey: "roundGlasses" } : undefined),
    clock: { now: () => NOW },
  };
  const getNotifications = createGetNotifications(sources);

  it("calcula los avisos de esa persona con el día de su navegador (su zona horaria)", async () => {
    const result = await getNotifications({ userId: "u1", today: "2026-10-15" });

    expect(result.ok && result.value.map((item) => item.id)).toEqual(["event:e1", "decision:dc1:2026-10-15", "date:d1:2026-10-15"]);
    expect(result.ok && result.value[2]).toMatchObject({ daysUntil: 0 });
  });

  it("un día que no es real, o a más de un día del servidor, no vale: usa el del servidor", async () => {
    for (const today of ["2026-10-20", "2026-02-30", "mañana", undefined]) {
      const result = await getNotifications({ userId: "u1", today });
      expect(result.ok && result.value.find((item) => item.kind === "date")).toMatchObject({ daysUntil: 1 });
    }
  });

  it("nunca mezcla datos de otra persona; sin perfil, invita a completarlo", async () => {
    const result = await getNotifications({ userId: "u2", today: TODAY });

    expect(result.ok && result.value.map((item) => item.kind)).toEqual(["profile"]);
  });

  it("SEC-07: suma el aviso de lo que va a caducar y, solo al administrador, el de las cuentas inactivas", async () => {
    const asked: Date[] = [];
    const withRetention = createGetNotifications({
      ...sources,
      getRetention: async (userId: string) => (userId === "u1" ? { months: 12 as const } : undefined),
      previewExpiring: async (userId: string, at: Date) => {
        asked.push(at);
        return userId === "u1" ? { notes: 1, experiences: 0, decisions: 2, before: new Date("2025-10-21T10:00:00Z"), firstOn: new Date("2026-10-18T03:30:00Z") } : undefined;
      },
      countInactiveAccounts: async (before: Date) => (before.toISOString() === "2025-10-14T10:00:00.000Z" ? 3 : -1),
    });

    const user = await withRetention({ userId: "u1", today: TODAY });
    expect(user.ok && user.value.map((item) => item.kind)).toEqual(["expiry", "event", "date"]);
    expect(asked).toEqual([new Date("2026-10-21T10:00:00Z")]);

    const admin = await withRetention({ userId: "u1", today: TODAY, rol: "admin" });
    expect(admin.ok && admin.value.slice(0, 2)).toEqual([{ kind: "inactive", id: "inactive:3", count: 3, link: "/admin" }, expect.objectContaining({ kind: "expiry" })]);
  });
});

