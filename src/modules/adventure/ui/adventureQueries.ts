import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getJson } from "@shared/ui/api/getJson";

const URL = "/api/agenda/adventure";

/** RF-49 (Aventura): las claves marcadas con "Quiero probarlo". */
export const adventureWishesKey = ["adventureWishes"] as const;

export function useAdventureWishes() {
  return useQuery({ queryKey: adventureWishesKey, queryFn: ({ signal }) => getJson<string[]>(URL, signal) });
}

/** Marcar o desmarcar, optimista (Aventura no es una categoría sensible): si el servidor falla, vuelve a como estaba. */
export function useToggleAdventureWish() {
  const queryClient = useQueryClient();
  return async function toggleAdventureWish(activityKey: string, wanted: boolean): Promise<boolean> {
    // Que una lectura en curso no pise el cambio al llegar.
    await queryClient.cancelQueries({ queryKey: adventureWishesKey });
    const previous = queryClient.getQueryData<string[]>(adventureWishesKey);
    queryClient.setQueryData<string[]>(adventureWishesKey, (current = []) => (wanted ? [...current.filter((key) => key !== activityKey), activityKey] : current.filter((key) => key !== activityKey)));
    try {
      const response = wanted
        ? await fetch(URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ activityKey }) })
        : await fetch(`${URL}?activity=${encodeURIComponent(activityKey)}`, { method: "DELETE" });
      if (response.ok) return true;
    } catch {
      // Sigue abajo: se deshace el cambio.
    }
    queryClient.setQueryData(adventureWishesKey, previous);
    return false;
  };
}
