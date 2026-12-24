import demoAccount from "#shared/infrastructure/demo/demoAccount.json" with { type: "json" };
import type { Locale } from "#shared/domain/locales.js";
import { isExcludedFromAi } from "#modules/categories/domain/CatalogCategory.js";
import { STANDARD_CATEGORIES } from "#modules/categories/domain/standardCategories.js";
import type { IdeaTexts } from "#modules/recommendations/domain/IdeaTexts.js";

interface DemoCategory {
  key: string;
  pastScores?: number[];
  current: number;
  helps?: string[];
  difficulties?: string[];
  /** Texto libre del diario: se lee del JSON, pero nunca sale de aquí. */
  experiences?: unknown[];
}

export interface DemoScore {
  key: string;
  name: string;
  current: number;
  pastScores: number[];
  trend: "up" | "down" | "steady";
  helps: string[];
  difficulties: string[];
}

/**
 * DEV-01: las puntuaciones de la cuenta de prueba (ficticia, TFM-01) para el servidor
 * MCP local, con el mismo criterio que lo que se manda a la IA: fuera las categorías
 * sensibles o excluidas (y las desconocidas), y nada de texto libre (diario ni
 * compartido): solo números y las etiquetas de los catálogos.
 */
export function demoScores(locale: Locale, texts: IdeaTexts, account: { categories: DemoCategory[] } = demoAccount.demo): DemoScore[] {
  return account.categories.flatMap((category) => {
    const standard = STANDARD_CATEGORIES.find((candidate) => candidate.key === category.key);
    if (!standard || isExcludedFromAi(standard.isSensitiveData, standard)) return [];
    const pastScores = category.pastScores ?? [];
    const previous = pastScores.at(-1) ?? category.current;
    return [
      {
        key: category.key,
        name: standard.translations[locale].name,
        current: category.current,
        pastScores,
        trend: category.current > previous ? "up" : category.current < previous ? "down" : "steady",
        helps: texts.experienceLabels(category.helps ?? [], locale),
        difficulties: texts.situationLabels(category.difficulties ?? [], locale),
      },
    ];
  });
}
