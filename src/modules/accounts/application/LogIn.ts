import { type Result, err, ok } from "#shared/domain/Result.js";
import { type AuthenticationError, DomainError, ServiceUnavailableError, ValidationError } from "#shared/domain/DomainError.js";
import { Email } from "../domain/Email.js";
import type { AuthProvider, LoggedInSession } from "../domain/AuthProvider.js";

export interface LogInInput {
  email: string;
  password: string;
}

/**
 * Caso de uso — RF-01 (login). No aplica la política de longitud de
 * contraseña de Password aquí — eso es una regla de alta, no de acceso; el
 * proveedor de auth es la fuente de verdad de si las credenciales son
 * correctas (ADR-06).
 */
export function createLogIn(authProvider: AuthProvider) {
  return async function logIn(
    input: LogInInput,
  ): Promise<Result<LoggedInSession, ValidationError | AuthenticationError | ServiceUnavailableError>> {
    const email = Email.create(input.email);
    if (!email.ok) return err(email.error);

    if (input.password.length === 0) {
      return err(new ValidationError("La contraseña es obligatoria"));
    }

    try {
      const session = await authProvider.logIn(email.value.value, input.password);
      return ok(session);
    } catch (error) {
      if (error instanceof DomainError) return err(error as AuthenticationError | ServiceUnavailableError);
      // Un fallo sin explicar no es una contraseña incorrecta: decirlo así haría dudar de ella.
      return err(new ServiceUnavailableError("No se pudo iniciar sesión"));
    }
  };
}
