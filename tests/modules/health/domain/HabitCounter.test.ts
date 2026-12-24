import { describe, expect, it } from "vitest";
import { counterSummary } from "@modules/health/domain/HabitCounter";

describe("Días sin (RF-49, Salud): el resumen de un contador", () => {
  it("sin recaídas, los días desde el inicio, la racha igual y lo ahorrado por día", () => {
    expect(counterSummary({ startedOn: "2026-12-01", slips: [], dailyCostCents: 500 }, "2026-12-20")).toEqual({ days: 19, daysWithout: 19, streak: 19, savedCents: 9500 });
  });

  it("una recaída no vuelve a cero: resta su día del total, la racha cuenta desde ella y lo ahorrado sigue", () => {
    expect(counterSummary({ startedOn: "2026-12-01", slips: ["2026-12-10", "2026-12-15"], dailyCostCents: 500 }, "2026-12-20")).toEqual({ days: 19, daysWithout: 17, streak: 5, savedCents: 8500 });
  });

  it("sin gasto, nada ahorrado; empezado hoy, cero días; y nunca negativo aunque el reloj vaya por detrás", () => {
    expect(counterSummary({ startedOn: "2026-12-20", slips: [] }, "2026-12-20")).toEqual({ days: 0, daysWithout: 0, streak: 0, savedCents: 0 });
    expect(counterSummary({ startedOn: "2026-12-21", slips: ["2026-12-21"] }, "2026-12-20")).toEqual({ days: 0, daysWithout: 0, streak: 0, savedCents: 0 });
  });
});
