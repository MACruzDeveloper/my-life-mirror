import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getJson } from "@shared/ui/api/getJson";
import type { LearningKind, LearningStatus } from "@modules/learning/domain/LearningGoal";

/** RF-49 (Formación): un reto de aprendizaje, como lo ve la pantalla. */
export interface LearningGoalDto {
  id: string;
  kind: LearningKind;
  title: string;
  status: LearningStatus;
  dueOn?: string;
  achievedOn?: string;
}

export type LearningGoalInput = Pick<LearningGoalDto, "kind" | "title" | "status" | "dueOn">;

const URL = "/api/agenda/learning";

/** Una sola caché para todos los retos; cada cambio la actualiza con la respuesta del servidor. */
export const learningGoalsKey = ["learningGoals"] as const;

export function useLearningGoals() {
  return useQuery({ queryKey: learningGoalsKey, queryFn: ({ signal }) => getJson<LearningGoalDto[]>(URL, signal) });
}

async function send(method: "POST" | "PATCH" | "DELETE", body?: unknown, id?: string): Promise<Response | undefined> {
  try {
    const url = id ? `${URL}?id=${encodeURIComponent(id)}` : URL;
    const response = await fetch(url, { method, ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}) });
    return response.ok ? response : undefined;
  } catch {
    return undefined;
  }
}

export function useLearningGoalActions() {
  const queryClient = useQueryClient();

  async function addGoal(input: LearningGoalInput): Promise<boolean> {
    const response = await send("POST", input);
    if (!response) return false;
    const created = (await response.json()) as LearningGoalDto;
    queryClient.setQueryData<LearningGoalDto[]>(learningGoalsKey, (current) => [...(current ?? []), created]);
    return true;
  }

  async function updateGoal(id: string, input: LearningGoalInput): Promise<boolean> {
    const response = await send("PATCH", { id, ...input });
    if (!response) return false;
    const updated = (await response.json()) as LearningGoalDto;
    queryClient.setQueryData<LearningGoalDto[]>(learningGoalsKey, (current) => current?.map((goal) => (goal.id === id ? updated : goal)));
    return true;
  }

  async function deleteGoal(id: string): Promise<boolean> {
    const response = await send("DELETE", undefined, id);
    if (!response) return false;
    queryClient.setQueryData<LearningGoalDto[]>(learningGoalsKey, (current) => current?.filter((goal) => goal.id !== id));
    return true;
  }

  return { addGoal, updateGoal, deleteGoal };
}
