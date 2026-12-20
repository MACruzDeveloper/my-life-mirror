import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getJson } from "@shared/ui/api/getJson";
import type { FuturePlan, Horizon, WorkStatus } from "@modules/work/domain/WorkProfile";

const URL = "/api/agenda/work";

export interface WorkChoice {
  status?: WorkStatus;
  future: Partial<Record<Horizon, FuturePlan>>;
  dreamJob?: string;
}

/** RF-49 (Trabajo): situación, dónde se ve y trabajo soñado (`null` si no ha respondido nada). */
export const workProfileKey = ["workProfile"] as const;

/** Las peticiones salen de una en una y en orden: la última gana. */
let queue: Promise<unknown> = Promise.resolve();

/** Trabajo: se guarda en el servidor, optimista (no es sensible). Si falla, se vuelve a leer lo guardado. */
export function useWorkProfile(enabled: boolean) {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: workProfileKey, queryFn: ({ signal }) => getJson<WorkChoice | null>(URL, signal), enabled });

  async function save(next: WorkChoice): Promise<boolean> {
    await queryClient.cancelQueries({ queryKey: workProfileKey });
    queryClient.setQueryData<WorkChoice | null>(workProfileKey, next);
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
    if (!saved) await queryClient.invalidateQueries({ queryKey: workProfileKey });
    return saved;
  }

  const data = query.data;
  return { choice: { ...(data?.status ? { status: data.status } : {}), future: data?.future ?? {}, ...(data?.dreamJob ? { dreamJob: data.dreamJob } : {}) } as WorkChoice, isPending: enabled && query.isPending, save };
}
