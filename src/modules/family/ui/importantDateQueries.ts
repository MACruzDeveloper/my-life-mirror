import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getJson } from "@shared/ui/api/getJson";
import type { ImportantDateKind } from "@modules/family/domain/ImportantDate";

const URL = "/api/agenda/dates";

export interface ImportantDateDto {
  id: string;
  title: string;
  kind: ImportantDateKind;
  month: number;
  day: number;
}

/** RF-49 (Familia): las fechas importantes; también las lee la campana. */
export const importantDatesKey = ["importantDates"] as const;

export function useImportantDates() {
  return useQuery({ queryKey: importantDatesKey, queryFn: ({ signal }) => getJson<ImportantDateDto[]>(URL, signal) });
}

/** Añadir y borrar, con la lista guardada actualizada al momento. */
export function useImportantDateActions() {
  const queryClient = useQueryClient();

  async function addDate(input: Omit<ImportantDateDto, "id">): Promise<boolean> {
    try {
      const response = await fetch(URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });
      if (!response.ok) return false;
      const added = (await response.json()) as ImportantDateDto;
      queryClient.setQueryData<ImportantDateDto[]>(importantDatesKey, (current = []) => [...current, added]);
      return true;
    } catch {
      return false;
    }
  }

  async function deleteDate(id: string): Promise<boolean> {
    try {
      const response = await fetch(`${URL}?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!response.ok) return false;
      queryClient.setQueryData<ImportantDateDto[]>(importantDatesKey, (current = []) => current.filter((date) => date.id !== id));
      return true;
    } catch {
      return false;
    }
  }

  return { addDate, deleteDate };
}
