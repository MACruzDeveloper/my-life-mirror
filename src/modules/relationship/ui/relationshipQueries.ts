import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getJson } from "@shared/ui/api/getJson";
import type { RelationshipStatus } from "@modules/relationship/domain/RelationshipProfile";

const URL = "/api/agenda/relationship";

export interface RelationshipChoice {
  status: RelationshipStatus;
  sinceYear?: number;
}

/** RF-49 (Pareja): la situación guardada (`null` si no ha respondido). */
export const relationshipProfileKey = ["relationshipProfile"] as const;

/** Las peticiones salen de una en una y en orden (el control de años manda varias seguidas): la última gana. */
let queue: Promise<unknown> = Promise.resolve();

/**
 * La situación de la página de Pareja. Con Pareja activa (con consentimiento)
 * se guarda en el servidor, optimista; sin activar, la elección vale solo
 * mientras la página está abierta: la página enseña igualmente su contenido,
 * pero no se guarda nada (RF-04).
 */
export function useRelationshipChoice(enabled: boolean) {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: relationshipProfileKey, queryFn: ({ signal }) => getJson<RelationshipChoice | null>(URL, signal), enabled });
  const [local, setLocal] = useState<RelationshipChoice | null>(null);
  const choice = local ?? query.data ?? null;

  async function choose(next: RelationshipChoice, canSave: boolean): Promise<boolean> {
    if (!canSave) {
      setLocal(next);
      return true;
    }
    setLocal(null);
    await queryClient.cancelQueries({ queryKey: relationshipProfileKey });
    queryClient.setQueryData<RelationshipChoice | null>(relationshipProfileKey, next);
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
    if (!saved) await queryClient.invalidateQueries({ queryKey: relationshipProfileKey });
    return saved;
  }

  return { choice, loading: enabled && query.isPending, choose };
}
