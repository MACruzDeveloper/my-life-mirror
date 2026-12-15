/**
 * RF-49 (Finanzas): las dos calculadoras. Son una cuenta, no una previsión: el
 * rendimiento lo elige la persona, y lo que rindió en el pasado no garantiza
 * nada (lo dice la interfaz al lado).
 */

/** Si invierto: lo inicial más una aportación cada mes, con interés compuesto mensual. */
export function futureValue({ initial, monthly, years, annualRatePct }: { initial: number; monthly: number; years: number; annualRatePct: number }): { contributed: number; value: number } {
  const months = Math.round(years * 12);
  const rate = annualRatePct / 100 / 12;
  const growth = (1 + rate) ** months;
  const fromMonthly = rate === 0 ? monthly * months : monthly * ((growth - 1) / rate);
  return { contributed: initial + monthly * months, value: initial * growth + fromMonthly };
}

/** Si dejo de pagar algo cada mes: lo que ahorro al año, en esos años, y lo que sería si lo invierto. */
export function cutSavings({ monthly, years, annualRatePct }: { monthly: number; years: number; annualRatePct: number }): { perYear: number; saved: number; invested: number } {
  const { contributed, value } = futureValue({ initial: 0, monthly, years, annualRatePct });
  return { perYear: monthly * 12, saved: contributed, invested: value };
}
