import { queryOptions, useQuery } from "@tanstack/react-query";
import { getJson } from "@shared/ui/api/getJson";
import type { AiNotice } from "@modules/recommendations/domain/OptionSuggester";

export interface RecommendationDto {
  id: string;
  categoryId: string;
  categoryName: string;
  /** Identidad en el catálogo: se muestra con `useCategoryLabel`. */
  catalogId?: string;
  templateKey: string;
  status: string;
}

/**
 * Bajo `["assessments", …]` a propósito: guardar puntuaciones o activar/desactivar
 * categorías ya invalidan `["assessments"]` (ver InterviewPage), y las
 * recomendaciones dependen de ambas cosas, así que se refrescan solas.
 */
export const RECOMMENDATIONS_KEY = ["assessments", "recommendations"] as const;

export const recommendationsQuery = queryOptions({ queryKey: RECOMMENDATIONS_KEY, queryFn: ({ signal }) => getJson<RecommendationDto[]>("/api/recommendations", signal) });

export function useRecommendations() {
  return useQuery(recommendationsQuery);
}

/** `notice`: se ve la idea original y se dice por qué: el tope diario de IA agotado (RF-40b) o la IA no disponible. */
export type PersonalizedIdeaDto = { source: "ai"; templateKey: string; text: string } | { source: "catalog"; templateKey: string; notice?: AiNotice };

/**
 * RF-40. Fuera de `["assessments"]` a propósito: guardar puntuaciones no debe
 * volver a pedirla (el servidor ya la guarda). Se invalida al desactivar la función.
 */
export const PERSONALIZED_IDEAS_KEY = ["personalized-ideas"] as const;

/**
 * Una idea del carrusel (UX-05), personalizada si procede. `experienceTags` va
 * en la clave: si cambian las opciones de "¿Qué te ayuda?" de la categoría, se
 * pide de nuevo y el servidor la reescribe (RF-40 v1.1).
 */
export function usePersonalizedIdea(recommendationId: string, templateKey: string, locale: string, experienceTags: readonly string[], enabled: boolean) {
  return useQuery({
    queryKey: [...PERSONALIZED_IDEAS_KEY, recommendationId, templateKey, locale, [...experienceTags].sort().join("|")],
    enabled,
    // Si la IA no respondió, la idea original no se da por definitiva: al volver a abrirla se prueba otra vez.
    staleTime: ({ state }: { state: { data?: PersonalizedIdeaDto } }) => (state.data?.source === "catalog" && state.data.notice === "unavailable" ? 0 : Infinity),
    // Con la señal de la carga: si se cancela (p. ej. al cambiar "¿Qué te ayuda?"), la petición se aborta.
    queryFn: async ({ signal }) => {
      const response = await fetch("/api/recommendations/personalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recommendationId, templateKey, locale }),
        signal,
      });
      if (!response.ok) throw new Error("personalize failed");
      return (await response.json()) as PersonalizedIdeaDto;
    },
  });
}
