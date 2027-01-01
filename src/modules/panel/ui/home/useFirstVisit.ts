import { useState } from "react";
import { useLocation } from "react-router";
import { useLatestScores } from "@modules/assessments/ui/queries";

/**
 * ¿Es la primera vez (ninguna puntuación)? Se decide al entrar en Inicio y se mantiene durante la visita:
 * la primera entrevista va en la misma página, y guardar su primera puntuación no debe cambiarla por el panel.
 * Al volver a entrar (otra navegación, aunque sea a la misma dirección), se decide otra vez.
 * `undefined` mientras cargan las puntuaciones.
 */
export function useFirstVisit(): boolean | undefined {
  const { data: latestScores } = useLatestScores();
  const { key } = useLocation();
  const [decision, setDecision] = useState<{ key: string; firstVisit: boolean } | null>(null);
  const current = latestScores === undefined ? undefined : !latestScores.some((latestScore) => latestScore.score !== undefined);

  // Estado ajustado durante el render (como recomienda React para recordar algo de renders anteriores).
  if (current !== undefined && decision?.key !== key) setDecision({ key, firstVisit: current });
  return decision?.key === key ? decision.firstVisit : current;
}
