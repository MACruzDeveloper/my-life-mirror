import { describe, expect, it } from "vitest";
import { familyMedia } from "../../../../src/modules/categories/ui/categoryMedia";

// RF-49 (Familia): la imagen cuenta el momento según lo que la persona ha contestado, nunca supone quién forma su familia.
describe("familyMedia", () => {
  it("con hijos, la mesa con peques, aunque también haya mascotas", () => {
    expect(familyMedia({ children: "yes", pets: ["dog"] }).url).toContain("familia-peques");
  });

  it("sin hijos (o sin decirlo) pero con mascotas, la del perro", () => {
    expect(familyMedia({ children: "no", pets: ["cat"] }).url).toContain("familia-mascota");
    expect(familyMedia({ children: "undisclosed", pets: ["other"] }).url).toContain("familia-mascota");
  });

  it("sin responder, o sin hijos ni mascotas, solo adultos", () => {
    expect(familyMedia(null).url).toContain("familia-adultos");
    expect(familyMedia({ children: "no", pets: [] }).url).toContain("familia-adultos");
  });
});
