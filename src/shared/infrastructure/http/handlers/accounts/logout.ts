import { z } from "zod";
import { clearedSessionCookies } from "#shared/infrastructure/cookies.js";
import { publicHandler } from "#shared/infrastructure/http/publicHandler.js";
import { reply } from "#shared/infrastructure/http/sessionHandler.js";

/**
 * Borra las dos cookies de sesión (SEC-05). El token de acceso caduca solo en una hora y, sin su cookie, el de renovación ya no llega a usarse.
 * Con la plantilla pública: solo POST y desde la propia app, para que otra web no pueda cerrarte la sesión con un formulario (CSRF).
 * Sin tope de intentos: no hay nada que adivinar.
 */
export default publicHandler({
  route: "/api/accounts/logout",
  summary: "Cerrar sesión: borra las dos cookies",
  // No lee el cuerpo (la app no manda ninguno); la plantilla sigue cortando uno desmesurado.
  schema: z.unknown(),
  execute: async () => reply(200, { ok: true }, { "Set-Cookie": clearedSessionCookies() }),
});
