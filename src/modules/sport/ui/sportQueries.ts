import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getJson } from "@shared/ui/api/getJson";
import type { SportAnswers } from "@modules/sport/domain/SportProfile";

const URL = "/api/agenda/sport";

/** RF-49 (Deporte): las respuestas de "Tu punto de partida"; `null` si todavía no hay. */
export const sportProfileKey = ["sportProfile"] as const;

export function useSportProfile() {
  return useQuery({ queryKey: sportProfileKey, queryFn: ({ signal }) => getJson<SportAnswers | null>(URL, signal) });
}

export function useSaveSportProfile() {
  const queryClient = useQueryClient();
  return async function saveSportProfile(answers: SportAnswers): Promise<boolean> {
    try {
      const response = await fetch(URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(answers) });
      if (!response.ok) return false;
      queryClient.setQueryData(sportProfileKey, (await response.json()) as SportAnswers);
      return true;
    } catch {
      return false;
    }
  };
}
