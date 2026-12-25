import { describe, expect, it } from "vitest";
import { buildBalance, MIN_SCORED_CATEGORIES } from "@modules/assessments/ui/balance/balance";

describe("buildBalance (RF-15)", () => {
  const latestScores = [
    { categoryId: "c1", categoryName: "Finanzas", score: 7 },
    { categoryId: "c2", categoryName: "Familia" },
    { categoryId: "c3", categoryName: "Deporte", score: 3 },
    { categoryId: "c4", categoryName: "Aventura", score: 9 },
  ];

  it("entran las puntuadas, en el orden recibido (el del catálogo), nunca ordenadas por puntuación", () => {
    const balance = buildBalance(latestScores);

    expect(balance.axes).toEqual([
      { name: "Finanzas", value: 7 },
      { name: "Deporte", value: 3 },
      { name: "Aventura", value: 9 },
    ]);
  });

  it("las no puntuadas quedan fuera y se listan como pendientes", () => {
    expect(buildBalance(latestScores).unscoredNames).toEqual(["Familia"]);
  });

  it("hace falta un mínimo de tres puntuadas para dibujar el radar", () => {
    expect(MIN_SCORED_CATEGORIES).toBe(3);
    expect(buildBalance(latestScores).hasEnoughData).toBe(true);
    expect(buildBalance(latestScores.slice(0, 3)).hasEnoughData).toBe(false);
  });
});

describe("primeras notas para comparar (RF-15, «antes y ahora»)", () => {
  const latestScores = [
    { categoryId: "c1", categoryName: "Finanzas", score: 7, recordedAt: "2026-12-20T10:00:00.000Z" },
    { categoryId: "c2", categoryName: "Familia" },
    { categoryId: "c3", categoryName: "Deporte", score: 3, recordedAt: "2026-11-02T10:00:00.000Z" },
    { categoryId: "c4", categoryName: "Aventura", score: 9, recordedAt: "2026-12-20T10:00:00.000Z" },
  ];
  // Sin ordenar a propósito: la primera es la de fecha más antigua, venga como venga.
  const sessions = [
    { recordedAt: "2026-12-20T10:00:00.000Z", entries: [{ categoryId: "c1", categoryName: "Finanzas", score: 7 }, { categoryId: "c4", categoryName: "Aventura", score: 9 }] },
    { recordedAt: "2026-10-01T10:00:00.000Z", entries: [{ categoryId: "c1", categoryName: "Finanzas", score: 4 }] },
    { recordedAt: "2026-11-02T10:00:00.000Z", entries: [{ categoryId: "c1", categoryName: "Finanzas", score: 5 }, { categoryId: "c3", categoryName: "Deporte", score: 3 }] },
  ];

  it("cada eje lleva la primera nota de su categoría y su fecha, en el mismo orden que los ejes", () => {
    const { start } = buildBalance(latestScores, sessions);
    expect(start?.values).toEqual([4, 3, 9]);
    expect(start?.dates).toEqual(["2026-10-01T10:00:00.000Z", "2026-11-02T10:00:00.000Z", "2026-12-20T10:00:00.000Z"]);
  });

  it("se ofrece comparar solo si alguna categoría tiene más de una nota", () => {
    expect(buildBalance(latestScores, sessions).canCompare).toBe(true);
    // Cada categoría, una sola nota: la primera es también la de ahora.
    const onlyOne = [sessions[0], { recordedAt: "2026-11-02T10:00:00.000Z", entries: [{ categoryId: "c3", categoryName: "Deporte", score: 3 }] }];
    expect(buildBalance(latestScores, onlyOne).canCompare).toBe(false);
  });

  it("sin historial (aún cargando o con error), no hay comparación", () => {
    expect(buildBalance(latestScores).canCompare).toBe(false);
    expect(buildBalance(latestScores).start).toBeUndefined();
  });
});

