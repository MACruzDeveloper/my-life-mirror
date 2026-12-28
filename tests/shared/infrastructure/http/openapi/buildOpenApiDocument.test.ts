import { describe, expect, it } from "vitest";
import { z } from "zod";
import { buildOpenApiDocument } from "@shared/infrastructure/http/openapi/buildOpenApiDocument";
import { createRouter } from "@shared/infrastructure/http/router";
import { action, sessionHandler } from "@shared/infrastructure/http/sessionHandler";
import { publicHandler } from "@shared/infrastructure/http/publicHandler";
import { ok } from "@shared/domain/Result";

const execute = async () => ok(undefined);
const Body = z.object({ name: z.string().max(10) });
const things = sessionHandler({ route: "/api/x/things", GET: action({ summary: "Listar", execute }), POST: action({ schema: Body, status: 201, execute }), DELETE: action({ query: z.object({ id: z.string().min(1).max(8) }), execute }) });
const build = (modules: { file: string; handler: Parameters<typeof createRouter>[1][string] }[]) => buildOpenApiDocument({ modules, version: "1.0.0" });

describe("buildOpenApiDocument: de las plantillas a OpenAPI 3.1", () => {
  it("cada acción de un router en su ruta, con su resumen, su grupo, su sesión, su cuerpo y sus respuestas", () => {
    const login = publicHandler({ route: "/api/x/login", schema: Body, limit: { name: "x", perIp: { max: 1, windowSeconds: 1 } }, execute });
    const document = build([{ file: "x/[action].ts", handler: createRouter("/api/x/", { things, login }) }]);

    expect(document.openapi).toBe("3.1.0");
    expect(Object.keys(document.paths)).toEqual(["/api/x/login", "/api/x/things"]);
    const list = document.paths["/api/x/things"].get;
    expect(list).toMatchObject({ operationId: "get_x_things", summary: "Listar", tags: ["x"], security: [{ sesion: [] }] });
    expect(list?.requestBody).toBeUndefined();
    expect(Object.keys(list?.responses ?? {})).toEqual(["200", "400", "401", "403", "500"]);

    const add = document.paths["/api/x/things"].post;
    expect(add?.summary).toBe("POST /api/x/things");
    // Entrada: zod quita las claves de más, no las rechaza (sin additionalProperties: false), y sin $schema.
    expect(add?.requestBody?.content["application/json"].schema).toEqual({ type: "object", properties: { name: { type: "string", maxLength: 10 } }, required: ["name"] });
    expect(Object.keys(add?.responses ?? {})).toEqual(["201", "400", "401", "403", "413", "500"]);

    const remove = document.paths["/api/x/things"].delete;
    expect(remove?.parameters).toEqual([{ name: "id", in: "query", required: true, schema: { type: "string", minLength: 1, maxLength: 8 } }]);

    const enter = document.paths["/api/x/login"].post;
    expect(enter?.security).toEqual([]);
    expect(Object.keys(enter?.responses ?? {})).toContain("429");
    expect(document.components.securitySchemes.sesion).toMatchObject({ type: "apiKey", in: "cookie", name: "sesion" });
  });

  it("un handler escrito a mano, sin plantilla, se nombra en el error", () => {
    const manual = async () => undefined;

    expect(() => build([{ file: "x/[action].ts", handler: createRouter("/api/x/", { things, manual }) }, { file: "y.ts", handler: manual }])).toThrow(/x\/\[action\]\.ts → manual[\s\S]*y\.ts/);
  });

  it("una acción cuya ruta no es la del router es una errata", () => {
    expect(() => build([{ file: "x/[action].ts", handler: createRouter("/api/x/", { otra: things }) }])).toThrow(/ruta incoherente/i);
  });

  it("un ejemplo que no cumple su esquema, o un esquema que JSON Schema no puede expresar, para el generador", () => {
    const BadExample = z.object({ name: z.string().max(3) }).meta({ examples: [{ name: "demasiado largo" }] });
    const withExample = sessionHandler({ route: "/api/x/a", POST: action({ schema: BadExample, execute }) });
    const withDate = sessionHandler({ route: "/api/x/b", POST: action({ schema: z.object({ when: z.date() }), execute }) });

    expect(() => build([{ file: "x/a.ts", handler: withExample }])).toThrow(/ejemplo/i);
    expect(() => build([{ file: "x/b.ts", handler: withDate }])).toThrow();
  });
});
