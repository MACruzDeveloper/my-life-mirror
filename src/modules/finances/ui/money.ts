/** Un separador que aparece una vez con 1 o 2 cifras detrás es de decimales; si no, de miles. */
function isDecimalSeparator(text: string, separator: string): boolean {
  const parts = text.split(separator);
  return parts.length === 2 && parts[1].length >= 1 && parts[1].length <= 2;
}

/** Quita los separadores de miles, comprobando que van cada tres cifras ("1.234.567"). */
function withoutThousands(text: string, separator: string): string | undefined {
  if (!text.includes(separator)) return text;
  const groups = text.split(separator);
  const valid = groups[0].length >= 1 && groups[0].length <= 3 && groups.slice(1).every((group) => group.length === 3);
  return valid ? groups.join("") : undefined;
}

/**
 * RF-49 (Finanzas): lo que se escribe en una cantidad, en céntimos. Vale el
 * formato español (1.234,56) y el inglés (1,234.56), con o sin el símbolo del
 * euro. Si hay los dos separadores, el último es el de los decimales.
 */
export function parseAmountToCents(text: string): number | undefined {
  const clean = text.replace(/[\s€]/g, "");
  if (!/^[\d.,]+$/.test(clean)) return undefined;
  const lastComma = clean.lastIndexOf(",");
  const lastDot = clean.lastIndexOf(".");
  let decimalSeparator: string | undefined;
  if (lastComma >= 0 && lastDot >= 0) decimalSeparator = lastComma > lastDot ? "," : ".";
  else if (lastComma >= 0 && isDecimalSeparator(clean, ",")) decimalSeparator = ",";
  else if (lastDot >= 0 && isDecimalSeparator(clean, ".")) decimalSeparator = ".";

  const [whole, decimals = "", ...rest] = decimalSeparator ? clean.split(decimalSeparator) : [clean];
  if (rest.length > 0) return undefined;
  if (decimalSeparator && (decimals.length === 0 || decimals.length > 2 || !/^\d+$/.test(decimals))) return undefined;
  const thousandsSeparator = decimalSeparator === "," ? "." : decimalSeparator === "." ? "," : clean.includes(",") ? "," : ".";
  const digits = withoutThousands(whole, thousandsSeparator);
  if (digits === undefined || !/^\d+$/.test(digits)) return undefined;
  return Number(digits) * 100 + Number(decimals.padEnd(2, "0"));
}

/** Una cantidad en céntimos, como dinero en el idioma de la persona (sin decimales si es redonda). */
export function formatCents(cents: number, locale: string): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency: "EUR", minimumFractionDigits: cents % 100 === 0 ? 0 : 2, maximumFractionDigits: 2 }).format(cents / 100);
}

/** Para volver a poner una cantidad guardada en su campo al editarla. */
export function centsToInput(cents: number, locale: string): string {
  return new Intl.NumberFormat(locale, { minimumFractionDigits: cents % 100 === 0 ? 0 : 2, maximumFractionDigits: 2, useGrouping: false }).format(cents / 100);
}
