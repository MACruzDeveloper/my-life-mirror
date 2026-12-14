import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getJson } from "@shared/ui/api/getJson";
import type { FavoriteKind, MeetingFrequency } from "@modules/agenda/domain/Favorite";

/** RF-49: un favorito, como lo ve la pantalla. */
export interface FavoriteDto {
  id: string;
  kind: FavoriteKind;
  name: string;
  everyDays?: MeetingFrequency;
  /** "AAAA-MM-DD". */
  lastMetOn?: string;
  addedOn: string;
}

/** Fuera de `["assessments"]`: un favorito no cambia ninguna puntuación. Cada cambio actualiza esta caché a mano. */
export const FAVORITES_KEY = ["agenda", "favorites"] as const;

export function useFavorites() {
  return useQuery({ queryKey: FAVORITES_KEY, queryFn: ({ signal }) => getJson<FavoriteDto[]>("/api/agenda/favorites", signal) });
}

/** Añadir, "Hemos quedado" y borrar: la caché se actualiza con la respuesta del servidor. `false`: no se pudo. */
export function useFavoriteActions() {
  const queryClient = useQueryClient();

  async function send(method: "POST" | "PATCH" | "DELETE", url: string, body: unknown, update: (current: FavoriteDto[], saved: FavoriteDto) => FavoriteDto[]): Promise<boolean> {
    try {
      const response = await fetch(url, { method, ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}) });
      if (!response.ok) return false;
      const saved = (await response.json()) as FavoriteDto;
      queryClient.setQueryData<FavoriteDto[]>(FAVORITES_KEY, (current) => update(current ?? [], saved));
      return true;
    } catch {
      return false;
    }
  }

  return {
    addFavorite: (input: Omit<FavoriteDto, "id" | "lastMetOn" | "addedOn">) => send("POST", "/api/agenda/favorites", input, (current, saved) => [...current, saved]),
    setLastMet: (id: string, lastMetOn: string | null) => send("PATCH", "/api/agenda/favorites", { id, lastMetOn }, (current, saved) => current.map((favorite) => (favorite.id === id ? saved : favorite))),
    deleteFavorite: (id: string) => send("DELETE", `/api/agenda/favorites?id=${encodeURIComponent(id)}`, undefined, (current) => current.filter((favorite) => favorite.id !== id)),
  };
}
