import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getJson } from "@shared/ui/api/getJson";
import type { AlternativesAnswer, DecisionOutcome, RepeatAnswer, ReviewOutcome } from "@modules/decisions/domain/Decision";
import { NOTIFICATIONS_KEY } from "@modules/panel/ui/notifications/notificationQueries";

/** RF-51: una decisión, como la ve la pantalla. */
export interface DecisionDto {
  id: string;
  title: string;
  decidedOn: string;
  categoryId?: string;
  influences: string[];
  feeling?: string;
  alternatives?: AlternativesAnswer;
  reviewOn: string;
  outcome?: DecisionOutcome;
  wouldRepeat?: RepeatAnswer;
  reviewedAt?: string;
}

export interface NewDecision {
  title: string;
  decidedOn: string;
  reviewOn: string;
  categoryId?: string;
  influences: string[];
  feeling?: string;
  alternatives?: AlternativesAnswer;
}

export interface DecisionReview {
  outcome: ReviewOutcome;
  wouldRepeat?: RepeatAnswer;
  nextReviewOn?: string;
}

/** Fuera de `["assessments"]`: una decisión no cambia ninguna nota. Resultados, Inicio, el calendario y las páginas de categoría comparten esta caché. */
export const DECISIONS_KEY = ["decisions"] as const;
const URL = "/api/categories/decisions";

const byNewest = (a: DecisionDto, b: DecisionDto) => b.decidedOn.localeCompare(a.decidedOn);

/** Una respuesta inesperada del servidor no rompe Resultados, Inicio ni el calendario: solo cuentan las decisiones con sus días. */
const validDecisions = (rows: unknown): DecisionDto[] =>
  Array.isArray(rows) ? rows.filter((row): row is DecisionDto => typeof row?.id === "string" && typeof row.title === "string" && typeof row.decidedOn === "string" && typeof row.reviewOn === "string") : [];

export function useDecisions() {
  return useQuery({ queryKey: DECISIONS_KEY, queryFn: ({ signal }) => getJson<unknown>(URL, signal), select: validDecisions });
}

/**
 * Apuntar, revisar y borrar: la caché se actualiza con la respuesta del
 * servidor, sin volver a pedir la lista. Los avisos de la campana dependen de
 * las revisiones pendientes: se invalidan.
 */
export function useDecisionActions() {
  const queryClient = useQueryClient();

  function update(change: (current: DecisionDto[]) => DecisionDto[]) {
    queryClient.setQueryData<unknown>(DECISIONS_KEY, (current: unknown) => change(validDecisions(current)));
    void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
  }

  async function send(method: string, url: string, body?: unknown): Promise<Response | undefined> {
    try {
      const response = await fetch(url, { method, ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}) });
      return response.ok ? response : undefined;
    } catch {
      return undefined;
    }
  }

  async function addDecision(input: NewDecision): Promise<boolean> {
    const response = await send("POST", URL, input);
    if (!response) return false;
    const created = (await response.json()) as DecisionDto;
    update((current) => [created, ...current].sort(byNewest));
    return true;
  }

  async function reviewDecision(id: string, review: DecisionReview): Promise<DecisionDto | undefined> {
    const response = await send("PATCH", URL, { id, ...review });
    if (!response) return undefined;
    const reviewed = (await response.json()) as DecisionDto;
    update((current) => current.map((decision) => (decision.id === id ? reviewed : decision)));
    return reviewed;
  }

  async function deleteDecision(id: string): Promise<boolean> {
    const response = await send("DELETE", `${URL}?id=${encodeURIComponent(id)}`);
    if (!response) return false;
    update((current) => current.filter((decision) => decision.id !== id));
    return true;
  }

  return { addDecision, reviewDecision, deleteDecision };
}
