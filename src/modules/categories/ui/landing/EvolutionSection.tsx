import { Suspense, lazy } from "react";
import Box from "@mui/material/Box";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import { useTranslation } from "react-i18next";
import { useAssessmentHistory, useLatestScores } from "@modules/assessments/ui/queries";
import { LandingSection } from "./LandingSection";

// Con la librería de gráficos: solo se descarga si hay algo que dibujar (como en Inicio).
const EvolutionPanel = lazy(() => import("@modules/assessments/ui/evolution/EvolutionPanel").then((module) => ({ default: module.EvolutionPanel })));

/** RF-49: la evolución (RF-16) de esta categoría. Sin ninguna nota, no ocupa sitio: la tarjeta de arriba ya invita a puntuarla. */
export function EvolutionSection({ catalogId, categoryName }: { catalogId: string; categoryName: string }) {
  const { t } = useTranslation();
  const latest = (useLatestScores().data ?? []).filter((score) => score.catalogId === catalogId && score.score !== undefined);
  const history = useAssessmentHistory();
  if (latest.length === 0) return null;

  return (
    <LandingSection icon={ShowChartIcon} title={t("evolucion.titulo")}>
      {/* Su sitio, reservado mientras llega la gráfica. */}
      <Box sx={{ minHeight: 320 }}>
        <Suspense fallback={null}>
          <EvolutionPanel latestScores={latest.map((score) => ({ ...score, categoryName }))} sessions={history.data} historyError={history.isError} />
        </Suspense>
      </Box>
    </LandingSection>
  );
}
