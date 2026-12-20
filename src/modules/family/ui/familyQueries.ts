import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getJson } from "@shared/ui/api/getJson";
import type { ChildAge, ChildrenAnswer, FamilyPet } from "@modules/family/domain/FamilyProfile";

const URL = "/api/agenda/family";

export interface FamilyChoice {
  children?: ChildrenAnswer;
  childAges: ChildAge[];
  pets: FamilyPet[];
}

/** RF-49 (Familia): hijos, edades y mascotas (`null` si no ha respondido nada). */
export const familyProfileKey = ["familyProfile"] as const;

/** Las peticiones salen de una en una y en orden (se marcan varias seguidas): la última gana. */
let queue: Promise<unknown> = Promise.resolve();

/** "Tu familia": se guarda en el servidor, optimista (Familia no es sensible). Si falla, se vuelve a leer lo guardado. */
export function useFamilyChoice(enabled: boolean) {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: familyProfileKey, queryFn: ({ signal }) => getJson<FamilyChoice | null>(URL, signal), enabled });

  async function choose(next: FamilyChoice): Promise<boolean> {
    await queryClient.cancelQueries({ queryKey: familyProfileKey });
    queryClient.setQueryData<FamilyChoice | null>(familyProfileKey, next);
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
    if (!saved) await queryClient.invalidateQueries({ queryKey: familyProfileKey });
    return saved;
  }

  // `isPending`: la imagen de Familia espera a saberlo, para no enseñar una y luego otra.
  return { choice: query.data ?? null, isPending: query.isPending, choose };
}
