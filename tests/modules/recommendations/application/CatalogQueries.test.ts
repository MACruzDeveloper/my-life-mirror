import { describe, expect, it } from "vitest";
import { createCatalogQueries, ListIdeasInput } from "@modules/recommendations/application/CatalogQueries";
import { JsonIdeaTexts } from "@modules/recommendations/infrastructure/JsonIdeaTexts";

const queries = createCatalogQueries(new JsonIdeaTexts());

describe("CatalogQueries (DEV-01): lectura del catálogo curado", () => {
  it("lista las categorías con ideas propias y 'general'", () => {
    const categories = queries.listCategories();

    expect(categories).toContain("deporte");
    expect(categories).toContain("general");
  });

  it("lee las ideas de una categoría en cada idioma, con su clave", () => {
    const es = queries.listIdeas({ category: "deporte", locale: "es" });
    const en = queries.listIdeas({ category: "deporte", locale: "en" });

    expect(es.map((idea) => idea.key)).toEqual(en.map((idea) => idea.key));
    expect(es[0]).toMatchObject({ key: "deporte.1", text: expect.any(String) });
    expect(es[0].text).not.toBe(en[0].text);
  });

  it("'general' devuelve las ideas generales; una categoría desconocida, ninguna", () => {
    expect(queries.listIdeas({ category: "general", locale: "es" }).map((idea) => idea.key)).toEqual(["general.1", "general.2", "general.3"]);
    expect(queries.listIdeas({ category: "noExiste", locale: "es" })).toEqual([]);
  });

  it("rechaza una entrada fuera del esquema", () => {
    expect(ListIdeasInput.safeParse({ category: "deporte", locale: "fr" }).success).toBe(false);
    expect(ListIdeasInput.safeParse({ category: "x".repeat(41), locale: "es" }).success).toBe(false);
  });

  it("comprueba un texto con el filtro determinista", () => {
    expect(queries.checkText({ text: "Corto." })).toEqual({ safe: false, reason: "length" });
  });
});
