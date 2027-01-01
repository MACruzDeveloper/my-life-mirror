import type { MediaKind } from "@modules/categories/domain/InspirationVideo";
import type { LandingIcon } from "@modules/categories/domain/landingIcons";
import { type QueryClient, queryOptions, useQuery } from "@tanstack/react-query";
import { getJson } from "@shared/ui/api/getJson";
import type { Locale } from "@shared/domain/locales";

export interface CategoryDto {
  id: string;
  /** Identidad en el catálogo: la interfaz nombra la categoría por aquí (ver `useCategoryLabel`). */
  catalogId?: string;
  /** Texto en el idioma por defecto (no se muestra: se usa `useCategoryLabel`). */
  name: string;
  description?: string;
  isSensitiveData?: boolean;
  status: "active" | "inactive";
  /** RF-41: opciones marcadas de "¿Qué te ayuda?" (claves de `experienceOptions`). */
  experienceTags?: string[];
  /** RF-42: situaciones que se lo ponen difícil (claves de `ideaSituations`). */
  difficultyTags?: string[];
}

export interface CatalogLabelDto {
  catalogId: string;
  key?: string;
  /** RF-45: fuera de la IA. */
  aiExcluded?: boolean;
  /** Retirada del catálogo (ADM-02): no se ofrece, pero el historial la nombra. */
  retired?: boolean;
  /** ADM-06: creada desde administración y con su página publicada. */
  page?: { icon: LandingIcon };
  translations: Partial<Record<Locale, { name: string; description: string }>>;
}

export const CATEGORIES_KEY = ["categories"] as const;
/** Bajo `["categories"]`: añadir o retirar una categoría (admin) invalida también los textos. */
export const CATEGORY_LABELS_KEY = ["categories", "labels"] as const;

export const categoriesQuery = queryOptions({ queryKey: CATEGORIES_KEY, queryFn: ({ signal }) => getJson<CategoryDto[]>("/api/categories", signal) });

/** Categorías del usuario (RF-06), en caché compartida entre pantallas. */
export function useCategories() {
  return useQuery(categoriesQuery);
}

/** Las categorías ya cargadas o, si la petición está en marcha, cuando llegue (sin pedirlas otra vez). */
export function ensureCategories(client: QueryClient): Promise<CategoryDto[]> {
  return client.ensureQueryData(categoriesQuery);
}

export const categoryLabelsQuery = queryOptions({ queryKey: CATEGORY_LABELS_KEY, queryFn: ({ signal }) => getJson<CatalogLabelDto[]>("/api/categories/translations", signal) });

/** Textos de todas las categorías del catálogo en cada idioma (RNF-10). */
export function useCategoryLabelsQuery() {
  return useQuery(categoryLabelsQuery);
}

/** RF-49 / ADM-04: un vídeo o podcast de inspiración, como lo ve la pantalla. */
export interface InspirationVideoDto {
  id: string;
  kind: MediaKind;
  categoryKey: string;
  locale: string;
  youtubeId: string;
  title: string;
  minutes?: number;
}

/** RF-49 / ADM-05: lo que administración ha cambiado en una página; lo que falta es lo que trae la app. */
export interface LandingContentDto {
  categoryKey: string;
  /** ADM-06: solo en las creadas desde administración, con su página publicada. */
  page?: { hero: { desktop: string; mobile: string }; icon: LandingIcon };
  media?: { kind: "video" | "image"; url: string };
  songUrl?: string;
  phrases: Partial<Record<Locale, string>>;
}

/** Bajo `["categories"]`; administración la invalida al cambiar una página. */
export const LANDING_CONTENT_KEY = ["categories", "landing"] as const;

export function useLandingContent(categoryKey: string, { enabled = true } = {}) {
  return useQuery({ queryKey: [...LANDING_CONTENT_KEY, categoryKey], queryFn: ({ signal }) => getJson<LandingContentDto>(`/api/categories/landing?category=${encodeURIComponent(categoryKey)}`, signal), enabled });
}

/** Bajo `["categories"]`; administración la invalida al añadir o quitar un vídeo. */
export const INSPIRATION_VIDEOS_KEY = ["categories", "videos"] as const;

/** Los vídeos y podcasts de la página de una categoría, en el idioma de la interfaz (o en otro, si no hay en ese). */
export function useInspirationVideos(categoryKey: string, locale: string) {
  return useQuery({
    queryKey: [...INSPIRATION_VIDEOS_KEY, categoryKey, locale],
    queryFn: ({ signal }) => getJson<InspirationVideoDto[]>(`/api/categories/videos?category=${encodeURIComponent(categoryKey)}&locale=${encodeURIComponent(locale)}`, signal),
  });
}
