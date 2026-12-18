import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getJson } from "@shared/ui/api/getJson";

const URL = "/api/agenda/adventure";

/** RF-49 (Aventura): las claves marcadas con "Quiero probarlo". */
export const adventureWishesKey = ["adventureWishes"] as const;

export function useAdventureWishes() {
  return useQuery({ queryKey: adventureWishesKey, queryFn: ({ signal }) => getJson<string[]>(URL, signal) });
}

/**
 * Las peticiones salen de una en una y en orden: con "marcar" y "desmarcar"
 * seguidos, la primera podría llegar al servidor la última y pisar a la
 * segunda. En el módulo, no en el componente: la ventana se cierra y se abre.
 */
let queue: Promise<unknown> = Promise.resolve();

/** Marcar o desmarcar, optimista (Aventura no es una categoría sensible). Si el servidor falla, se vuelve a leer lo guardado de verdad. */
export function useToggleAdventureWish() {
  const queryClient = useQueryClient();
  return async function toggleAdventureWish(activityKey: string, wanted: boolean): Promise<boolean> {
    // Que una lectura en curso no pise el cambio al llegar.
    await queryClient.cancelQueries({ queryKey: adventureWishesKey });
    queryClient.setQueryData<string[]>(adventureWishesKey, (current = []) => (wanted ? [...current.filter((key) => key !== activityKey), activityKey] : current.filter((key) => key !== activityKey)));
    const request = queue.then(async () => {
      try {
        const response = wanted
          ? await fetch(URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ activityKey }) })
          : await fetch(`${URL}?activity=${encodeURIComponent(activityKey)}`, { method: "DELETE" });
        return response.ok;
      } catch {
        return false;
      }
    });
    queue = request;
    const saved = await request;
    if (!saved) await queryClient.invalidateQueries({ queryKey: adventureWishesKey });
    return saved;
  };
}
