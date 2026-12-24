import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getJson } from "@shared/ui/api/getJson";
import type { FinanceKind, FinancePeriod } from "@modules/finances/domain/FinanceEntry";

/** RF-49 (Finanzas): una fila de Tu dinero, como la ve la pantalla. */
export interface FinanceEntryDto {
  id: string;
  kind: FinanceKind;
  name: string;
  amountCents: number;
  period?: FinancePeriod;
  monthlyPaymentCents?: number;
  savedCents?: number;
  dueOn?: string;
}

export type FinanceEntryInput = Omit<FinanceEntryDto, "id">;

/** Una sola caché para toda la tabla; cada cambio la actualiza con la respuesta del servidor. */
export const financesKey = ["finances"] as const;

export function useFinances() {
  return useQuery({ queryKey: financesKey, queryFn: ({ signal }) => getJson<FinanceEntryDto[]>("/api/agenda/finances", signal) });
}

async function send(method: "POST" | "PATCH" | "DELETE", body?: unknown, id?: string): Promise<Response | undefined> {
  try {
    const url = id ? `/api/agenda/finances?id=${encodeURIComponent(id)}` : "/api/agenda/finances";
    const response = await fetch(url, { method, ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}) });
    return response.ok ? response : undefined;
  } catch {
    return undefined;
  }
}

export function useFinanceActions() {
  const queryClient = useQueryClient();

  async function addEntry(input: FinanceEntryInput): Promise<boolean> {
    const response = await send("POST", input);
    if (!response) return false;
    const created = (await response.json()) as FinanceEntryDto;
    queryClient.setQueryData<FinanceEntryDto[]>(financesKey, (current) => [...(current ?? []), created]);
    return true;
  }

  async function updateEntry(id: string, input: FinanceEntryInput): Promise<boolean> {
    const response = await send("PATCH", { id, ...input });
    if (!response) return false;
    const updated = (await response.json()) as FinanceEntryDto;
    queryClient.setQueryData<FinanceEntryDto[]>(financesKey, (current) => current?.map((entry) => (entry.id === id ? updated : entry)));
    return true;
  }

  async function deleteEntry(id: string): Promise<boolean> {
    const response = await send("DELETE", undefined, id);
    if (!response) return false;
    queryClient.setQueryData<FinanceEntryDto[]>(financesKey, (current) => current?.filter((entry) => entry.id !== id));
    return true;
  }

  return { addEntry, updateEntry, deleteEntry };
}
