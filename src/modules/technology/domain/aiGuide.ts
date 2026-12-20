import areas from "./catalog/aiAreas.json" with { type: "json" };
import work from "./catalog/aiWork.json" with { type: "json" };
import content from "./catalog/content.json" with { type: "json" };

/**
 * RF-49 (Tecnología): "La IA, para ti". Contenido curado (CAT-01), escrito por
 * una persona: nada de esta guía se genera con IA (RD-09). Una pestaña por cada
 * página de categoría, con usos, un prompt para copiar y su límite; en las
 * delicadas (`careful`), además, lo que una IA no sustituye.
 */
export interface AiArea {
  readonly category: string;
  readonly uses: readonly string[];
  readonly careful?: boolean;
}

/** "La IA en tu trabajo": las profesiones del perfil (RF-46), agrupadas; «Otra» no tiene grupo. */
export interface AiWorkGroup {
  readonly group: string;
  readonly occupations: readonly string[];
  readonly uses: readonly string[];
}

export const AI_AREAS: readonly AiArea[] = areas;
export const AI_WORK_GROUPS: readonly AiWorkGroup[] = work;
export const AI_GUIDE_CONTENT: { readonly neverShare: readonly string[] } = content;

/** El grupo de una profesión del perfil, o `undefined` sin profesión o con «Otra». */
export function aiWorkGroupFor(occupation: string | undefined): AiWorkGroup | undefined {
  return occupation === undefined ? undefined : AI_WORK_GROUPS.find((group) => group.occupations.includes(occupation));
}
