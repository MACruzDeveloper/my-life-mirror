import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getJson } from "@shared/ui/api/getJson";
import type { HobbyMarkKind } from "@modules/hobbies/domain/HobbyMark";

const URL = "/api/agenda/hobbies";

export interface HobbyMarkView {
  hobbyKey: string;
  mark: HobbyMarkKind;
}

/** RF-49 (Vida social): las aficiones marcadas con "Me gusta" o "Quiero probar". */
export const hobbyMarksKey = ["hobbyMarks"] as const;

export function useHobbyMarks() {
  return useQuery({ queryKey: hobbyMarksKey, queryFn: ({ signal }) => getJson<HobbyMarkView[]>(URL, signal) });
}

/**
 * Poner, cambiar o quitar (`null`) la marca de una afición. Optimista (Vida
 * social no es una categoría sensible). Las peticiones salen de una en una y en
 * orden: con dos clics seguidos ("Me gusta" y luego "Quiero probar"), la
 * primera podría llegar al servidor la última y pisar a la segunda. Si una
 * falla, se vuelve a leer lo guardado de verdad. La cola, en el módulo, como en Aventura.
 */
let queue: Promise<unknown> = Promise.resolve();

export function useSetHobbyMark() {
  const queryClient = useQueryClient();
  return async function setHobbyMark(hobbyKey: string, mark: HobbyMarkKind | null): Promise<boolean> {
    // Que una lectura en curso no pise el cambio al llegar.
    await queryClient.cancelQueries({ queryKey: hobbyMarksKey });
    queryClient.setQueryData<HobbyMarkView[]>(hobbyMarksKey, (current = []) => {
      if (mark === null) return current.filter((saved) => saved.hobbyKey !== hobbyKey);
      return current.some((saved) => saved.hobbyKey === hobbyKey) ? current.map((saved) => (saved.hobbyKey === hobbyKey ? { hobbyKey, mark } : saved)) : [...current, { hobbyKey, mark }];
    });
    const request = queue.then(async () => {
      try {
        const response =
          mark === null
            ? await fetch(`${URL}?hobby=${encodeURIComponent(hobbyKey)}`, { method: "DELETE" })
            : await fetch(URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ hobbyKey, mark }) });
        return response.ok;
      } catch {
        return false;
      }
    });
    queue = request;
    const saved = await request;
    if (!saved) await queryClient.invalidateQueries({ queryKey: hobbyMarksKey });
    return saved;
  };
}
