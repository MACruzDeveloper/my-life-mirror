/**
 * RF-51, parte A: lo que se repite en el diario de decisiones. Reglas fijas, sin
 * IA: cuenta lo que tuvo en cuenta, cómo decidió y si había alternativas en las
 * que salieron bien y, aparte, en las que repetiría (salir bien no es decidir
 * bien). Solo desde 8 revisadas, y siempre como «aparece a menudo», nunca como
 * consejo (RES-09).
 */
export const MIN_REVIEWED_FOR_PATTERNS = 8;
/** Un grupo de menos no dice nada. */
const MIN_GROUP = 3;
const MIN_COUNT = 2;
const PER_GROUP = 2;

export type PatternGroup = "good" | "repeat";
export type PatternKind = "influence" | "feeling" | "alternatives";

export interface DecisionPattern {
  readonly group: PatternGroup;
  /** Cuántas decisiones hay en el grupo. */
  readonly total: number;
  readonly kind: PatternKind;
  readonly key: string;
  /** En cuántas de ellas aparece. */
  readonly count: number;
}

interface ReviewedLike {
  readonly outcome?: string;
  readonly wouldRepeat?: string;
  readonly influences: readonly string[];
  readonly feeling?: string;
  readonly alternatives?: string;
}

const KIND_ORDER: readonly PatternKind[] = ["influence", "feeling", "alternatives"];

function patternsOf(group: PatternGroup, decisions: readonly ReviewedLike[]): DecisionPattern[] {
  if (decisions.length < MIN_GROUP) return [];
  const counts = new Map<string, { kind: PatternKind; key: string; count: number }>();
  const add = (kind: PatternKind, key: string | undefined) => {
    if (!key) return;
    const id = `${kind}:${key}`;
    counts.set(id, { kind, key, count: (counts.get(id)?.count ?? 0) + 1 });
  };
  for (const decision of decisions) {
    for (const influence of new Set(decision.influences)) add("influence", influence);
    add("feeling", decision.feeling);
    // «No lo pensé» o «no había» no son algo que «aparezca»: solo cuenta que sí había alternativas.
    if (decision.alternatives === "yes") add("alternatives", "yes");
  }
  return [...counts.values()]
    .filter((item) => item.count >= MIN_COUNT && item.count * 2 >= decisions.length)
    .sort((a, b) => b.count - a.count || KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) || a.key.localeCompare(b.key))
    .slice(0, PER_GROUP)
    .map((item) => ({ group, total: decisions.length, ...item }));
}

/** Cuántas hay revisadas y, desde 8, lo que se repite (como mucho dos frases por grupo). */
export function decisionPatterns(decisions: readonly ReviewedLike[]): { reviewed: number; patterns: DecisionPattern[] } {
  const reviewed = decisions.filter((decision) => decision.outcome !== undefined);
  if (reviewed.length < MIN_REVIEWED_FOR_PATTERNS) return { reviewed: reviewed.length, patterns: [] };
  return {
    reviewed: reviewed.length,
    patterns: [...patternsOf("good", reviewed.filter((decision) => decision.outcome === "good")), ...patternsOf("repeat", reviewed.filter((decision) => decision.wouldRepeat === "yes"))],
  };
}
