import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import type { ServerResponse } from "node:http";
import { publicReadHandler } from "@shared/infrastructure/http/publicReadHandler";
import { documentationOf } from "@shared/infrastructure/http/apiDescription";
import type { AppContext } from "@shared/infrastructure/container";
import { err, ok } from "@shared/domain/Result";
import { NotFoundError } from "@shared/domain/DomainError";

function fakeResponse() {
  const res = {
    statusCode: 0,
    headers: {} as Record<string, string>,
    body: undefined as unknown,
    writeHead: vi.fn((status: number, headers: Record<string, string>) => {
      res.statusCode = status;
      res.headers = headers;
    }),
    end: vi.fn((chunk: string) => void (res.body = JSON.parse(chunk))),
  };
  return res as typeof res & ServerResponse;
}

const request = (method = "GET", url = "/api/x?category=salud") => ({ method, url, headers: { host: "app.example" } }) as never;
const context = {} as AppContext;

async function call(handler: ReturnType<typeof publicReadHandler>, req: never) {
  const res = fakeResponse();
  await handler(req, res);
  return res;
}

describe("publicReadHandler: la plantilla del contenido común que se lee sin sesión (UX-15)", () => {
  it("responde a un GET sin sesión, con la consulta de la URL validada y sin guardarse en caché", async () => {
    const execute = vi.fn(async ({ query }: { query: { category: string } }) => ok({ category: query.category }));
    const handler = publicReadHandler({ route: "/api/x", query: z.object({ category: z.string().min(1).max(10) }), getContext: () => context, execute });
    const res = await call(handler, request());

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ category: "salud" });
    expect(res.headers["Cache-Control"]).toBe("no-store");
    // Sin la consulta, o demasiado larga: 400, sin ejecutar nada.
    expect((await call(handler, request("GET", "/api/x"))).statusCode).toBe(400);
    expect((await call(handler, request("GET", "/api/x?category=muchisimas-letras"))).statusCode).toBe(400);
    expect(execute).toHaveBeenCalledOnce();
  });

  it("solo lee: cualquier otro método es un 405 y no ejecuta nada", async () => {
    const execute = vi.fn(async () => ok({}));
    const handler = publicReadHandler({ route: "/api/x", getContext: () => context, execute });

    for (const method of ["POST", "PATCH", "DELETE"]) expect((await call(handler, request(method))).statusCode).toBe(405);
    expect(execute).not.toHaveBeenCalled();
  });

  it("traduce los errores con la tabla común, y un fallo inesperado es un 500 genérico", async () => {
    const notFound = await call(publicReadHandler({ route: "/api/x", getContext: () => context, execute: async () => err(new NotFoundError("no está")) }), request());
    const crash = await call(publicReadHandler({ route: "/api/x", getContext: () => context, execute: async () => { throw new Error("secreto interno"); } }), request());

    expect(notFound.statusCode).toBe(404);
    expect(crash.statusCode).toBe(500);
    expect(JSON.stringify(crash.body)).not.toContain("secreto");
  });

  it("se documenta como GET público", () => {
    const handler = publicReadHandler({ route: "/api/x", summary: "Algo común", execute: async () => ok({}) });
    expect(documentationOf(handler)).toEqual({ kind: "endpoint", route: "/api/x", operations: [{ method: "GET", access: "public", status: 200, summary: "Algo común" }] });
  });
});
