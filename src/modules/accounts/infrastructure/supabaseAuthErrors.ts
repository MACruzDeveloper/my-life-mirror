import { isAuthApiError } from "@supabase/supabase-js";
import { AuthenticationError, ServiceUnavailableError } from "#shared/domain/DomainError.js";

/**
 * El error de un inicio de sesión fallido. Solo es «contraseña incorrecta» cuando Supabase ha
 * respondido y ha rechazado las credenciales (un 4xx); sin conexión, con el servidor caído o la
 * base pausada (responde 540 con una página HTML), el servicio no está disponible. Un 429 de
 * Supabase también: la persona no ha hecho nada mal, solo tiene que esperar.
 */
export function logInFailure(error: unknown): AuthenticationError | ServiceUnavailableError {
  if (error && !(isAuthApiError(error) && error.status >= 400 && error.status < 500 && error.status !== 429)) {
    return new ServiceUnavailableError("El servicio de autenticación no está disponible");
  }
  return new AuthenticationError("Email o contraseña incorrectos");
}
