import type { TFunction } from "i18next";

/**
 * RNF-10: el mensaje que ve la persona cuando la API responde con un error. Nunca el texto del
 * servidor (`error`), que va en un idioma fijo, a veces inglés y a veces español: siempre uno
 * traducido, elegido por el `code`. `byCode`: los códigos con texto propio en esa pantalla (ya
 * traducidos); el resto, `fallback`, el genérico de la pantalla.
 */
export function apiErrorMessage(t: TFunction, data: unknown, fallback: string, byCode: Readonly<Record<string, string>> = {}): string {
  const code = typeof data === "object" && data !== null && "code" in data && typeof data.code === "string" ? data.code : undefined;
  if (code === "RATE_LIMITED") return t("comun.demasiadosIntentos");
  return (code !== undefined && byCode[code]) || fallback;
}
