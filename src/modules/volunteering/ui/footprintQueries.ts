import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getJson } from "@shared/ui/api/getJson";
import type { CarLabel, HomeRating } from "@modules/volunteering/domain/Footprint";

const URL = "/api/agenda/footprint";

export interface FootprintChoice {
  doing: string[];
  wanted: string[];
  homeRating?: HomeRating;
  carLabel?: CarLabel;
}

/** RF-49 (Voluntariado, fase 2): "Tu huella" (`null` si no ha respondido nada). */
export const footprintKey = ["footprint"] as const;

/** Las peticiones salen de una en una y en orden (se marcan varias seguidas): la última gana. */
let queue: Promise<unknown> = Promise.resolve();

/** "Tu huella": se guarda en el servidor, optimista (no es sensible). Si falla, se vuelve a leer lo guardado. */
export function useFootprint(enabled: boolean) {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: footprintKey, queryFn: ({ signal }) => getJson<FootprintChoice | null>(URL, signal), enabled });

  async function save(next: FootprintChoice): Promise<boolean> {
    await queryClient.cancelQueries({ queryKey: footprintKey });
    queryClient.setQueryData<FootprintChoice | null>(footprintKey, next);
    const request = queue.then(async () => {
      try {
        const response = await fetch(URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next) });
        return response.ok;
      } catch {
        return false;
      }
    });
    queue = request;
    const saved = await request;
    if (!saved) await queryClient.invalidateQueries({ queryKey: footprintKey });
    return saved;
  }

  return { footprint: query.data ?? { doing: [], wanted: [] }, save };
}
