import { useQuery } from "@tanstack/react-query";
import { getJson } from "@shared/ui/api/getJson";

export interface AdminUserDto {
  id: string;
  email: string;
  name?: string;
  rol: "usuario" | "premium" | "admin";
  suspendido: boolean;
  creadoEn: string;
  /** SEC-07: la última actividad (o, si no hay, el último inicio de sesión). */
  ultimoAcceso?: string;
  /** SEC-07: sin actividad en 12 meses; el administrador puede borrarla. */
  inactivo?: boolean;
}

export interface AuditEntryDto {
  id: string;
  actorId: string;
  action: string;
  targetId?: string;
  detail?: string;
  occurredAt: string;
}

export const ADMIN_USERS_KEY = ["admin", "users"] as const;
export const ADMIN_AUDIT_KEY = ["admin", "audit"] as const;
export const ADMIN_AI_SPEND_KEY = ["admin", "ai-spend"] as const;

/** ADM-07: lo que devuelve `/api/admin/ai-spend` (las fechas, en ISO). */
export interface AiSpendDto {
  month: { from: string; calls: number; totalUsd: number; byLabel: { label: string; calls: number; costUsd: number }[] };
  balance?: { checkedUsd: number; checkedAt: string; spentSinceUsd: number; estimatedUsd: number; low: boolean };
  checks: { id: string; balanceUsd: number; checkedAt: string }[];
}

export function useAdminUsers() {
  return useQuery({ queryKey: ADMIN_USERS_KEY, queryFn: ({ signal }) => getJson<AdminUserDto[]>("/api/admin/users", signal) });
}

export function useAdminAiSpend() {
  return useQuery({ queryKey: ADMIN_AI_SPEND_KEY, queryFn: ({ signal }) => getJson<AiSpendDto>("/api/admin/ai-spend", signal) });
}

export function useAdminAudit() {
  return useQuery({ queryKey: ADMIN_AUDIT_KEY, queryFn: ({ signal }) => getJson<AuditEntryDto[]>("/api/admin/audit", signal) });
}

/** POST de una acción de administración; devuelve el estado y el cuerpo para que la pantalla explique el error. */
export async function postAdmin<T = unknown>(action: string, body: unknown): Promise<{ ok: boolean; status: number; data: T }> {
  const response = await fetch(`/api/admin/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { ok: response.ok, status: response.status, data: (await response.json()) as T };
}
