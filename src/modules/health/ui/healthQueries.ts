import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getJson } from "@shared/ui/api/getJson";
import type { RitualStep } from "@modules/health/domain/SleepRitual";
import type { ChoiceOutcome } from "@modules/categories/ui/landing/ChoiceFeedback";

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

  /** `canSave` puede llegar después (las categorías aún cargando): lo elegido se ve ya, y la siguiente elección parte de ello. */
  async function choose(next: HealthHabitsChoice, canSave: boolean | Promise<boolean>): Promise<ChoiceOutcome> {
    // Lo elegido se sigue viendo mientras se actualiza la caché: si se vaciaba antes, se pintaba un momento sin
    // elección, y lo que dependía de ella se volvía a montar (en Pareja, el control de años perdía el foco).
    setLocal(next);
    if (!(await canSave)) return "local";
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
    // Si falla, se vuelve a lo que tenga el servidor.
    if (!saved) {
      setLocal(null);
      await queryClient.invalidateQueries({ queryKey: healthHabitsKey });
    }
    return saved ? "saved" : "failed";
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

const COUNTERS_URL = "/api/agenda/counters";

export interface HabitCounterData {
  habitKey: string;
  startedOn: string;
  dailyCostCents?: number;
  slips: string[];
}

/** RF-49 (Salud, fase 2): los contadores de «Días sin». */
export const habitCountersKey = ["habitCounters"] as const;

/** «Días sin»: cada cambio va al servidor y la caché se actualiza con lo que devuelve (no optimista: valida fechas). */
export function useHabitCounters(enabled: boolean) {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: habitCountersKey, queryFn: ({ signal }) => getJson<HabitCounterData[]>(COUNTERS_URL, signal), enabled });

  async function send(method: "POST" | "PATCH", body: unknown): Promise<boolean> {
    try {
      const response = await fetch(COUNTERS_URL, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!response.ok) return false;
      const counter = (await response.json()) as HabitCounterData;
      queryClient.setQueryData<HabitCounterData[]>(habitCountersKey, (current = []) =>
        current.some((item) => item.habitKey === counter.habitKey) ? current.map((item) => (item.habitKey === counter.habitKey ? counter : item)) : [...current, counter],
      );
      return true;
    } catch {
      return false;
    }
  }

  async function remove(habitKey: string): Promise<boolean> {
    try {
      const response = await fetch(`${COUNTERS_URL}?habit=${encodeURIComponent(habitKey)}`, { method: "DELETE" });
      if (!response.ok) return false;
      queryClient.setQueryData<HabitCounterData[]>(habitCountersKey, (current = []) => current.filter((item) => item.habitKey !== habitKey));
      return true;
    } catch {
      return false;
    }
  }

  return {
    counters: Array.isArray(query.data) ? query.data : [],
    start: (input: { habitKey: string; startedOn: string; dailyCostCents?: number }) => send("POST", input),
    slip: (habitKey: string, on: string) => send("PATCH", { habitKey, on }),
    remove,
  };
}
