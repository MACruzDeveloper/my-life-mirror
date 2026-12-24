import { describe, expect, it } from "vitest";
import type { TFunction } from "i18next";
import { apiErrorMessage } from "@shared/ui/api/apiErrorMessage";

const t = ((key: string) => `[${key}]`) as unknown as TFunction;

// RNF-10: el texto del servidor va en un idioma fijo (a veces inglés, a veces español): nunca se enseña.
describe("apiErrorMessage", () => {
  it("nunca devuelve el texto del servidor: sin un código conocido, el de la pantalla", () => {
    expect(apiErrorMessage(t, { error: "Only active categories can be scored", code: "VALIDATION_ERROR" }, "Fallback")).toBe("Fallback");
  });

  it("un código con texto propio de la pantalla gana al genérico", () => {
    expect(apiErrorMessage(t, { error: "A category with that name already exists", code: "CONFLICT" }, "Fallback", { CONFLICT: "Ya existe" })).toBe("Ya existe");
  });

  it("demasiados intentos se dice igual en todas las pantallas", () => {
    expect(apiErrorMessage(t, { code: "RATE_LIMITED" }, "Fallback")).toBe("[comun.demasiadosIntentos]");
  });

  it("una respuesta que no es un objeto (HTML de un proxy, por ejemplo) da el genérico", () => {
    expect(apiErrorMessage(t, "<html>", "Fallback")).toBe("Fallback");
  });
});
