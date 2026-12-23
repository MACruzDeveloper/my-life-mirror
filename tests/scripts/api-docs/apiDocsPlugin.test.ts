import { describe, expect, it, vi } from "vitest";
import { fileURLToPath } from "node:url";
import type { IncomingMessage, ServerResponse } from "node:http";
import { createApiDocsMiddleware } from "../../../scripts/api-docs/apiDocsPlugin";

const root = fileURLToPath(new URL("../../../", import.meta.url));

async function get(url: string) {
  const middleware = createApiDocsMiddleware({ root, loadDocument: async () => ({ openapi: "3.1.0" }) });
  const res = { statusCode: 0, headers: {} as Record<string, string>, body: "" };
  const response = {
    writeHead: (status: number, headers: Record<string, string> = {}) => Object.assign(res, { statusCode: status, headers }),
    end: (chunk?: string | Buffer) => void (res.body = String(chunk ?? "")),
  } as unknown as ServerResponse;
  const next = vi.fn();
  await middleware({ url, method: "GET" } as IncomingMessage, response, next);
  return { ...res, next };
}

describe("apiDocs: la documentación de la API, solo en local (/api-docs/)", () => {
  it("sirve la página, Swagger UI y el documento generado al momento, con la política de contenido de producción", async () => {
    const page = await get("/api-docs/");
    expect(page.statusCode).toBe(200);
    expect(page.body).toContain("swagger-ui-bundle.js");
    expect(page.headers["Content-Security-Policy"]).toContain("script-src 'self'");

    expect((await get("/api-docs/swagger-ui-bundle.js")).headers["Content-Type"]).toMatch(/javascript/);
    expect(JSON.parse((await get("/api-docs/openapi.json")).body)).toEqual({ openapi: "3.1.0" });
    expect((await get("/api-docs")).statusCode).toBe(302);
  });

  it("solo una lista cerrada de archivos: nada fuera de ella (ni rutas con ../) y lo demás sigue a la app", async () => {
    expect((await get("/api-docs/../../.env")).statusCode).toBe(404);
    expect((await get("/api-docs/package.json")).statusCode).toBe(404);
    expect((await get("/categorias")).next).toHaveBeenCalled();
  });
});
