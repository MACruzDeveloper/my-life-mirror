import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getJson } from "@shared/ui/api/getJson";
import type { HelpWay, VolunteerCause } from "@modules/volunteering/domain/VolunteerProfile";

const URL = "/api/agenda/volunteering";

export interface VolunteerChoice {
  causes: VolunteerCause[];
  way?: HelpWay;
}

/** RF-49 (Voluntariado): causas y forma de ayudar (`null` si no ha respondido nada). */
export const volunteerProfileKey = ["volunteerProfile"] as const;

/** Las peticiones salen de una en una y en orden (se marcan varias seguidas): la última gana. */
let queue: Promise<unknown> = Promise.resolve();

/** "Cómo quieres ayudar": se guarda en el servidor, optimista (Voluntariado no es sensible). Si falla, se vuelve a leer lo guardado. */
export function useVolunteerChoice(enabled: boolean) {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: volunteerProfileKey, queryFn: ({ signal }) => getJson<VolunteerChoice | null>(URL, signal), enabled });

  async function choose(next: VolunteerChoice): Promise<boolean> {
    await queryClient.cancelQueries({ queryKey: volunteerProfileKey });
    queryClient.setQueryData<VolunteerChoice | null>(volunteerProfileKey, next);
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
    if (!saved) await queryClient.invalidateQueries({ queryKey: volunteerProfileKey });
    return saved;
  }

  return { choice: query.data ?? null, choose };
}
