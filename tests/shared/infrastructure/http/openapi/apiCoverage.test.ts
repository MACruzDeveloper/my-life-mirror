import { describe, expect, it } from "vitest";
import { buildOpenApiDocument, ErrorBody } from "@shared/infrastructure/http/openapi/buildOpenApiDocument";
import { documentationOf } from "@shared/infrastructure/http/apiDescription";
import type { HttpHandler } from "@shared/infrastructure/http/router";
import { errorResponse } from "@shared/infrastructure/http/sessionHandler";

// Las funciones reales de api/, como las despliega Vercel.
const modules = Object.entries(import.meta.glob<HttpHandler>("/api/**/*.ts", { eager: true, import: "default" })).map(([path, handler]) => ({ file: path.replace(/^\/api\//, ""), handler }));

describe("la documentación de la API cubre toda la API (OpenAPI, npm run docs:api)", () => {
  it("cada función de api/ y cada acción de sus routers está documentada (con una plantilla)", () => {
    expect(() => buildOpenApiDocument({ modules, version: "test" })).not.toThrow();
  });

  it("la ruta de cada controlador coincide con su archivo (una errata en `route` no se notaba)", () => {
    for (const { file, handler } of modules) {
      const description = documentationOf(handler);
      const path = `/api/${file.replace(/\.ts$/, "").replace(/\/index$/, "")}`;
      if (description?.kind === "router") expect(description.prefix, file).toBe(`${path.replace(/\/\[action\]$/, "")}/`);
      else expect(description?.route, file).toBe(path);
    }
  });

  it("como mucho 12 funciones (plan Hobby de Vercel; lo mismo que check:api, antes)", () => {
    expect(modules.length).toBeLessThanOrEqual(12);
  });

  it("los errores de la API siempre tienen la forma documentada (ErrorBody)", () => {
    for (const error of [{ code: "NOT_FOUND", message: "No" }, { code: "WEAK_PASSWORD", message: "Débil", reason: "corta", rules: ["minLength"] }]) {
      expect(ErrorBody.strict().safeParse(errorResponse(error)[1]).success).toBe(true);
    }
  });

  it("los ejemplos no usan cuentas reales (ni la de demostración ni la de administración local)", () => {
    const text = JSON.stringify(buildOpenApiDocument({ modules, version: "test" }));
    expect(text).not.toMatch(/@example\.com|demo@|admin@/);
  });
});
