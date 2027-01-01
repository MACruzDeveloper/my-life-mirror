import { useProfile } from "@modules/accounts/ui/queries";
import { useLatestScores } from "@modules/assessments/ui/queries";
import { Dashboard } from "./Dashboard";
import { FirstTimeWelcome } from "./FirstTimeWelcome";
import { LoadErrorState } from "./LoadErrorState";
import { useFirstVisit } from "./useFirstVisit";
import { PageLoader } from "@shared/ui/components/PageLoader";

/**
 * Página de inicio tras el login (RF-39). Solo decide qué mostrar; cada
 * estado es su propio componente:
 * - cargando → indicador; también espera al perfil (se piden a la vez), para que el
 *   saludo salga ya con el nombre: si llegara después, el título podría pasar a dos
 *   líneas y empujar la página (CLS). Si el perfil falla, saluda sin nombre;
 * - error al cargar → `LoadErrorState` (con reintento; no es lo mismo que "primera vez");
 * - sin ninguna puntuación → `FirstTimeWelcome`, con la primera entrevista en la misma página (se decide al
 *   entrar: guardar la primera puntuación no la cambia por el panel, `useFirstVisit`);
 * - si no → `Dashboard`, el panel (RF-14 + RF-16).
 * Ver docs/user-stories/RF-14-panel-general.md y RF-16-evolucion-temporal.md.
 */
export function Home() {
  const { data: latestScores, isPending, isError, refetch } = useLatestScores();
  const profile = useProfile();
  const firstVisit = useFirstVisit();

  if (isPending || profile.isPending) {
    return (
      <PageLoader />
    );
  }

  if (isError) {
    return <LoadErrorState onRetry={() => void refetch()} />;
  }

  if (firstVisit) {
    return <FirstTimeWelcome />;
  }

  return <Dashboard latestScores={latestScores} />;
}
