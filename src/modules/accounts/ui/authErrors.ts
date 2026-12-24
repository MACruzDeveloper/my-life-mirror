import type { TFunction } from "i18next";
import { apiErrorMessage } from "@shared/ui/api/apiErrorMessage";

/** Lo que responde la API cuando una acción de cuenta no sale bien. */
export interface AuthErrorBody {
  error?: string;
  code?: string;
}

/** El mensaje que ve la persona, traducido, a partir del `code` del servidor; el resto, el genérico de la pantalla. */
export function authErrorMessage(t: TFunction, data: AuthErrorBody, fallback: string): string {
  return apiErrorMessage(t, data, fallback, { EMAIL_NOT_ACCEPTED: t("registro.errorEmail"), WEAK_PASSWORD: t("contrasena.noCumple") });
}
