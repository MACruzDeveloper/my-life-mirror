import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getJson } from "@shared/ui/api/getJson";
import type { RitualStep } from "@modules/health/domain/SleepRitual";

const HABITS_URL = "/api/agenda/health";
const RITUAL_URL = "/api/agenda/sleep";

export interface HealthHabitsChoice {
  doing: string[];
  changing: string[];
}

/** RF-49 (Salud): los hábitos guardados (`null` si no ha respondido). */
export const healthHabitsKey = ["healthHabits"] as const;
/** RF-49 (Salud): el ritual para dormir guardado (`null` si no tiene). */
export const sleepRitualKey = ["sleepRitual"] as const;

/** Las peticiones salen de una en una y en orden (se marcan varios seguidos): la última gana. */
let queue: Promise<unknown> = Promise.resolve();

/**
 * "Tus hábitos". Con Salud activa (con consentimiento) se guardan en el
 * servidor, optimista; sin activar, la elección vale solo mientras la página
 * está abierta: se ve cómo empezar, pero no se guarda nada (RF-04), como en Pareja.
 */
export function useHealthHabits(enabled: boolean) {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: healthHabitsKey, queryFn: ({ signal }) => getJson<HealthHabitsChoice | null>(HABITS_URL, signal), enabled });
  const [local, setLocal] = useState<HealthHabitsChoice | null>(null);

  async function choose(next: HealthHabitsChoice, canSave: boolean): Promise<boolean> {
    if (!canSave) {
      setLocal(next);
      return true;
    }
    setLocal(null);
    await queryClient.cancelQueries({ queryKey: healthHabitsKey });
    queryClient.setQueryData<HealthHabitsChoice | null>(healthHabitsKey, next);
    const request = queue.then(async () => {
      try {
        const response = await fetch(HABITS_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next) });
        return response.ok;
      } catch {
        return false;
      }
    });
    queue = request;
    const saved = await request;
    if (!saved) await queryClient.invalidateQueries({ queryKey: healthHabitsKey });
    return saved;
  }

  const saved = query.data;
  return { habits: local ?? { doing: saved?.doing ?? [], changing: saved?.changing ?? [] }, choose };
}

/** "Tu ritual para dormir": se guarda al pulsar Guardar (no optimista: el servidor lo devuelve ordenado). */
export function useSleepRitual(enabled: boolean) {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: sleepRitualKey, queryFn: ({ signal }) => getJson<{ steps: RitualStep[] } | null>(RITUAL_URL, signal), enabled });

  async function save(steps: RitualStep[]): Promise<boolean> {
    try {
      const response = await fetch(RITUAL_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ steps }) });
      if (!response.ok) return false;
      queryClient.setQueryData(sleepRitualKey, (await response.json()) as { steps: RitualStep[] });
      return true;
    } catch {
      return false;
    }
  }

  return { steps: query.data?.steps ?? [], save };
}
