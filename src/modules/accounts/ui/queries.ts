import { queryOptions, useQuery } from "@tanstack/react-query";
import type { RetentionMonths } from "@modules/accounts/domain/DataRetention";
import type { Gender } from "@modules/accounts/domain/Profile";
import { getJson } from "@shared/ui/api/getJson";
import { useOptionalSession } from "@shared/ui/context/SessionContext";

export interface ProfileResponse {
  name: string;
  birthDate?: string;
  gender?: Gender;
  timeZone?: string;
  /** RF-26: clave del avatar elegido del catálogo. */
  avatarKey?: string;
  /** RF-46: claves de la profesión y las aficiones, de las listas cerradas. */
  occupation?: string;
  hobbies?: string[];
  /** RF-40: ideas personalizadas con IA activadas por el usuario. */
  aiIdeasEnabled?: boolean;
  /** RF-45: sugerencias de la IA a partir de las experiencias, activadas por el usuario. */
  aiSuggestionsEnabled?: boolean;
}

export const PROFILE_KEY = ["profile"] as const;

export const profileQuery = queryOptions({ queryKey: PROFILE_KEY, queryFn: ({ signal }) => getJson<ProfileResponse | null>("/api/accounts/profile", signal) });

/** Perfil del usuario (RF-03); `null` si todavía no tiene (react-query no admite `undefined` como dato). */
export function useProfile(enabled = true) {
  return useQuery({ ...profileQuery, enabled });
}

/** RF-40: hay que pedir ideas personalizadas solo si la función existe en este despliegue y el usuario la activó. */
export function useAiIdeasActive(): boolean {
  const session = useOptionalSession();
  const available = session?.aiIdeasAvailable === true;
  // Sin la función disponible ni siquiera se pide el perfil.
  const profile = useProfile(available);
  return available && profile.data?.aiIdeasEnabled === true;
}

/** RF-45: el botón "Sugerir opciones con IA" solo aparece si la función existe y el usuario la activó. */
export function useAiSuggestionsActive(): boolean {
  const session = useOptionalSession();
  const available = session?.aiIdeasAvailable === true;
  const profile = useProfile(available);
  return available && profile.data?.aiSuggestionsEnabled === true;
}

/** SEC-07: el plazo de caducidad (`null`, «nunca») y, en las cuentas que ya existían, el día de su primer borrado (ISO). */
export interface RetentionResponse {
  months: RetentionMonths | null;
  graceUntil?: string;
}

export const RETENTION_KEY = ["retention"] as const;

export function useRetention() {
  return useQuery({ queryKey: RETENTION_KEY, queryFn: ({ signal }) => getJson<RetentionResponse>("/api/accounts/retention", signal) });
}
