import { z } from "zod";
import { sessionCookies } from "#shared/infrastructure/cookies.js";
import { AUTH_LIMITS, MAX_EMAIL_LENGTH, MAX_PASSWORD_INPUT_LENGTH } from "#shared/infrastructure/http/authLimits.js";
import { publicHandler } from "#shared/infrastructure/http/publicHandler.js";
import { reply } from "#shared/infrastructure/http/sessionHandler.js";

const LoginSchema = z.object({
  email: z.string().max(MAX_EMAIL_LENGTH),
  password: z.string().max(MAX_PASSWORD_INPUT_LENGTH),
}).meta({
  // Ejemplo inventado, para la documentación de la API: nunca una cuenta real ni la de demostración.
  description: "Email y contraseña. La respuesta nunca dice cuál de los dos falla (SEC-01).",
  examples: [{ email: "persona@example.org", password: "Ejemplo-inventado-2026" }],
});

/**
 * Controlador HTTP — ADR-03 apartado 3.4 / ADR-06. El token que emite Supabase se
 * guarda en una cookie httpOnly puesta aquí — nunca se devuelve en el
 * cuerpo de la respuesta ni se maneja en el cliente.
 *
 * Aquí no se da ninguna pista (SEC-01): email desconocido, contraseña
 * equivocada o contraseña que no cumpliría la política reciben el mismo 401
 * con el mismo mensaje. Y los intentos están contados (SEC-02). Lo único que se distingue es
 * que el servidor no responda (503): no dice nada de la cuenta, y evita culpar a la contraseña.
 */
export default publicHandler({
  route: "/api/accounts/login",
  summary: "Iniciar sesión: pone la cookie de sesión; nunca dice por qué falla (SEC-01)",
  schema: LoginSchema,
  limit: { name: "login", ...AUTH_LIMITS.login, identity: (body) => body.email },
  execute: async ({ context, body }) => {
    const result = await context.logIn(body);
    if (!result.ok && result.error.code === "SERVICE_UNAVAILABLE") return reply(503, { error: "Servicio no disponible", code: result.error.code });
    if (!result.ok) return reply(401, { error: "Email o contraseña incorrectos" });
    return reply(200, { id: result.value.id, email: result.value.email }, { "Set-Cookie": sessionCookies(result.value) });
  },
});
