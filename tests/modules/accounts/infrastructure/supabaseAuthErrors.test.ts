import { describe, expect, it } from "vitest";
import { AuthApiError, AuthRetryableFetchError, AuthUnknownError } from "@supabase/supabase-js";
import { logInFailure } from "@modules/accounts/infrastructure/supabaseAuthErrors";

describe("logInFailure: solo es «contraseña incorrecta» si Supabase ha respondido y ha dicho que no", () => {
  it("credenciales que no valen: el mismo error sin pistas de siempre (SEC-01)", () => {
    expect(logInFailure(new AuthApiError("Invalid login credentials", 400, "invalid_credentials")).code).toBe("AUTHENTICATION_ERROR");
    expect(logInFailure(null).code).toBe("AUTHENTICATION_ERROR");
  });

  it("sin conexión, servidor caído o base pausada: el servicio no está disponible, no es la contraseña", () => {
    expect(logInFailure(new AuthRetryableFetchError("fetch failed", 0)).code).toBe("SERVICE_UNAVAILABLE");
    expect(logInFailure(new AuthRetryableFetchError("Bad Gateway", 502)).code).toBe("SERVICE_UNAVAILABLE");
    // Un proyecto pausado responde 540 con una página HTML: la librería lo da como error desconocido.
    expect(logInFailure(new AuthUnknownError("Unexpected token <", new Error())).code).toBe("SERVICE_UNAVAILABLE");
    expect(logInFailure(new AuthApiError("Too many requests", 429, "over_request_rate_limit")).code).toBe("SERVICE_UNAVAILABLE");
  });
});
