import { describe, expect, it } from "vitest";
import { parseAmountToCents } from "@modules/finances/ui/money";

describe("las cantidades que se escriben en Tu dinero (RF-49, Finanzas)", () => {
  it("entiende el formato español y el inglés, con o sin miles y con el símbolo del euro", () => {
    expect(parseAmountToCents("1234")).toBe(123_400);
    expect(parseAmountToCents("1.234")).toBe(123_400);
    expect(parseAmountToCents("1.234,56 €")).toBe(123_456);
    expect(parseAmountToCents("1,234.56")).toBe(123_456);
    expect(parseAmountToCents("12,5")).toBe(1250);
    expect(parseAmountToCents("12.99")).toBe(1299);
    expect(parseAmountToCents("250.000")).toBe(25_000_000);
  });

  it("no da por buena una cantidad que no lo es", () => {
    for (const text of ["", "abc", "-50", "1,2,3.4.5", "12,345,6", "1,234.56.7"]) expect(parseAmountToCents(text), text).toBeUndefined();
  });
});
