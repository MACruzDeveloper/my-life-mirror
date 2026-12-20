import { useState } from "react";
import { dayFromToday } from "@modules/recommendations/ui/planDates";
import { type FavoriteDto, useFavoriteActions } from "../favoriteQueries";

/** "Hemos quedado" y "Hecho hoy": apuntar el día de hoy, y poder deshacer el último. Devuelven `false` si no se pudo. */
export function useDoneToday() {
  const { setLastMet } = useFavoriteActions();
  // El último y la fecha que había antes, para deshacerlo.
  const [last, setLast] = useState<{ id: string; previous: string | null }>();

  return {
    async mark({ id, lastMetOn }: FavoriteDto): Promise<boolean> {
      const saved = await setLastMet(id, dayFromToday(0));
      if (saved) setLast({ id, previous: lastMetOn ?? null });
      return saved !== undefined;
    },
    async undo(): Promise<boolean> {
      if (!last) return true;
      const saved = await setLastMet(last.id, last.previous);
      if (saved) setLast(undefined);
      return saved !== undefined;
    },
    canUndo: (id: string) => last?.id === id,
  };
}
