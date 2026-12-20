import type { CategoryPageKey } from "./categoryPages";

/**
 * RF-49 (Fase 2): las categorías con la página completa (evolución, idea para un
 * momento, próximos planes, qué ayuda y qué lo pone difícil). Se añaden de una en
 * una; cada una necesita sus ideas en `plannedIdeas.json` (un test lo comprueba).
 */
export const COMPLETE_PAGES: readonly CategoryPageKey[] = ["vidaSocial", "espiritualidad", "economia", "formacion", "deporte", "aventura", "pareja", "familia", "voluntariado", "tecnologia", "salud", "trabajo"];
