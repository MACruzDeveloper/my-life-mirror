import { describe, expect, it, vi } from "vitest";
import type { ServerResponse } from "node:http";
import logout from "@shared/infrastructure/http/handlers/accounts/logout";
import session from "@shared/infrastructure/http/handlers/accounts/session";

function fakeResponse() {
  const res = {
    statusCode: 0,
    headers: {} as Record<string, string | string[]>,
    body: undefined as unknown,
    writeHead: vi.fn((status: number, headers: Record<string, string | string[]>) => {
      res.statusCode = status;
      res.headers = headers;
    }),
    end: vi.fn((chunk: string) => void (res.body = JSON.parse(chunk))),
  };
  return res as typeof res & ServerResponse;
}

function request({ method = "POST", headers = {} }: { method?: string; headers?: Record<string, string> } = {}) {
  return { method, url: "/api/accounts/x", headers: { host: "app.example", ...headers } } as never;
}

async function call(handler: (req: never, res: ServerResponse) => unknown, req: never) {
  const res = fakeResponse();
  await handler(req, res);
  return res;
}

describe("logout y session: los dos controladores de la sesión, con las mismas defensas que las plantillas", () => {
  it("cerrar sesión solo con POST y desde la propia app: otra web no puede cerrarte la sesión (CSRF)", async () => {
    expect((await call(logout, request({ method: "GET" }))).statusCode).toBe(405);
    const foreign = await call(logout, request({ headers: { origin: "https://otra-web.example" } }));
    expect(foreign.statusCode).toBe(403);
    expect(foreign.headers["Set-Cookie"]).toBeUndefined();

    const own = await call(logout, request({ headers: { origin: "https://app.example" } }));
    expect(own.statusCode).toBe(200);
    expect(String(own.headers["Set-Cookie"])).toMatch(/sesion=;/);
  });

  it("la sesión solo se consulta con GET", async () => {
    const res = await call(session, request({ method: "POST" }));
    expect(res.statusCode).toBe(405);
    expect(res.headers["Cache-Control"]).toBe("no-store");
  });
});
