import { describe, expect, it } from "vitest";
import { z } from "zod";
import { documentationOf } from "@shared/infrastructure/http/apiDescription";
import { createRouter } from "@shared/infrastructure/http/router";
import { action, sessionHandler } from "@shared/infrastructure/http/sessionHandler";
import { publicHandler } from "@shared/infrastructure/http/publicHandler";
import { ok } from "@shared/domain/Result";

const Body = z.object({ name: z.string().max(10) });
const execute = async () => ok(undefined);

describe("las plantillas se describen solas (documentación OpenAPI)", () => {
  it("sessionHandler: cada método con su acceso, su estado, su resumen y su cuerpo (nunca en GET)", () => {
    const handler = sessionHandler({ route: "/api/x/things", GET: action({ summary: "Listar", schema: Body, execute }), POST: action({ schema: Body, status: 201, execute }) });

    expect(documentationOf(handler)).toEqual({
      kind: "endpoint",
      route: "/api/x/things",
      operations: [
        { method: "GET", access: "session", status: 200, summary: "Listar", body: undefined },
        { method: "POST", access: "session", status: 201, summary: undefined, body: Body },
      ],
    });
  });

  it("publicHandler: solo POST, sin sesión y con tope de intentos si lo tiene", () => {
    const handler = publicHandler({ route: "/api/x/login", summary: "Entrar", schema: Body, status: 201, limit: { name: "x", perIp: { max: 1, windowSeconds: 1 } }, execute });

    expect(documentationOf(handler)).toEqual({ kind: "endpoint", route: "/api/x/login", operations: [{ method: "POST", access: "public", status: 201, summary: "Entrar", body: Body, rateLimited: true }] });
  });

  it("createRouter: su prefijo y sus acciones; un handler escrito a mano no tiene descripción", () => {
    const manual = () => undefined;
    const router = createRouter("/api/x/", { manual });

    expect(documentationOf(router)).toEqual({ kind: "router", prefix: "/api/x/", routes: { manual } });
    expect(documentationOf(manual)).toBeUndefined();
  });
});
