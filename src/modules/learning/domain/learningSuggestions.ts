import suggestions from "./catalog/learningSuggestions.json" with { type: "json" };
import type { LearningKind } from "./LearningGoal.js";

export interface LearningSuggestion {
  readonly key: string;
  /** El tipo de reto que se crea al apuntarla. */
  readonly kind: LearningKind;
  /** Las profesiones del perfil (RF-46) para las que encaja; vacía, para cualquiera. */
  readonly occupations: readonly string[];
}

/**
 * RF-49 (Formación): qué se podría aprender. Contenido curado (CAT-01): claves,
 * tipo y profesiones, aquí; los textos, en `formacion.sugerencias.temas.<clave>`.
 * Genéricas a propósito: sin marcas, academias ni enlaces que caduquen.
 */
export const LEARNING_SUGGESTIONS = suggestions as LearningSuggestion[];

/** Lo de su profesión, si la hay, y aparte lo que sirve a cualquiera. */
export function learningSuggestionsFor(occupation: string | undefined): { forOccupation: LearningSuggestion[]; forEveryone: LearningSuggestion[] } {
  return {
    forOccupation: occupation ? LEARNING_SUGGESTIONS.filter((suggestion) => suggestion.occupations.includes(occupation)) : [],
    forEveryone: LEARNING_SUGGESTIONS.filter((suggestion) => suggestion.occupations.length === 0),
  };
}
