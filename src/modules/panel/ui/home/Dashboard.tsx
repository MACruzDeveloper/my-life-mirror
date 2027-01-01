import { lazy, Suspense } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import EditNoteIcon from "@mui/icons-material/EditNote";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router";
import { useAssessmentHistory } from "@modules/assessments/ui/queries";
import type { LatestScoreDto } from "@modules/assessments/ui/queries";
import { useCategoryLabel } from "@modules/categories/ui/categoryLabels";
import { RecommendationButton } from "@modules/recommendations/ui/RecommendationButton";
import { useRecommendations } from "@modules/recommendations/ui/queries";
import { AgendaSummary } from "./AgendaSummary";
import { CheckInReminder } from "./CheckInReminder";
import { DecideInvite } from "./DecideInvite";
import { DashboardGuide } from "./DashboardGuide";
import { DecisionsLine } from "./DecisionsLine";
import { IdeasSummary } from "./IdeasSummary";
import { LeisureIdeas } from "./LeisureIdeas";
import { SavedIdeas } from "./SavedIdeas";
import { staleCategories } from "./staleCategories";
import { useAiIdeasActive, useProfile } from "@modules/accounts/ui/queries";
import { LAYOUT } from "@shared/ui/layout";

/**
 * Los gráficos (Apache ECharts) se cargan solo al llegar al panel: son la mayor
 * parte del peso de la app y la portada, el login o el registro no los usan.
 */
const BalanceCard = lazy(() => import("@modules/assessments/ui/balance/BalanceCard").then((module) => ({ default: module.BalanceCard })));
const EvolutionPanel = lazy(() => import("@modules/assessments/ui/evolution/EvolutionPanel").then((module) => ({ default: module.EvolutionPanel })));

/**
 * Mientras llega un gráfico, su hueco, sin indicador de carga (07_UI.md, apartado 8): al volver a Inicio
 * el código ya está descargado y el hueco dura un instante; un indicador ahí sería un parpadeo, y sin
 * hueco, lo de debajo saltaría. La altura, la del gráfico que va a llegar.
 */
function ChartsFallback({ minHeight }: { minHeight: { xs: number; sm: number } }) {
  return <Box aria-busy="true" sx={{ minHeight }} />;
}

/** Alturas de los gráficos (RadarChart y TimeLineChart, por defecto). */
const RADAR_HEIGHT = { xs: 250, sm: 320 };
const TIMELINE_HEIGHT = { xs: 170, sm: 190 };

/**
 * El panel (RF-14 + RF-15 + RF-16): primero el equilibrio de hoy (radar) y
 * después, una tarjeta por categoría activa con su puntuación actual y su evolución, y el botón de la recomendación abierta si la hay
 * (RF-18). La composición evaluaciones + recomendaciones se hace aquí, no en
 * un caso de uso combinado del servidor (ver la historia de RF-14). Las
 * tarjetas de detalle viven en Resultados.
 */
export function Dashboard({ latestScores }: { latestScores: LatestScoreDto[] }) {
  const { t } = useTranslation();
  // Secundarios respecto a las puntuaciones: si tardan o fallan, el panel se ve igual.
  const recommendationsQuery = useRecommendations();
  const recommendations = recommendationsQuery.data ?? [];
  const history = useAssessmentHistory();
  const personalize = useAiIdeasActive();
  // Para saludar por su nombre (y en femenino o masculino si lo ha indicado).
  const profileData = useProfile().data;
  const profile = profileData && !Array.isArray(profileData) ? profileData : undefined;
  const { categoryLabel, isPending: labelsPending } = useCategoryLabel();
  // Los gráficos reciben el nombre ya en el idioma de la interfaz: no saben nada de traducciones.
  const displayedScores = latestScores.map((latestScore) => ({ ...latestScore, categoryName: categoryLabel(latestScore.catalogId).name }));

  if (labelsPending) return <ChartsFallback minHeight={RADAR_HEIGHT} />;
  // «¿Tienes que decidir algo?» va junto a «Hace tiempo que no miras» si se ve; si no, junto al radar.
  const hasReminder = staleCategories(displayedScores, new Date()).length > 0;
  const categoryNames = Object.fromEntries(displayedScores.map((latestScore) => [latestScore.categoryId, latestScore.categoryName]));

  return (
    <Box sx={{ maxWidth: LAYOUT.page, mx: "auto", mt: 3, px: 2, display: "flex", flexDirection: "column", gap: 2 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
        <Typography variant="h1">
          {profile?.name ? t("panel.bienvenidaNombre", { nombre: profile.name, context: profile.gender }) : t("panel.bienvenidaSinNombre")}
        </Typography>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          {/* El de acción, en el color de acento: el negro azulado es el de la cabecera y no se distinguía. */}
          <Button component={RouterLink} to="/perfil/calendario" variant="outlined" color="secondary" startIcon={<CalendarMonthOutlinedIcon />}>
            {t("cuenta.calendario")}
          </Button>
          <Button component={RouterLink} to="/perfil/entrevista" variant="contained" color="secondary" startIcon={<EditNoteIcon />}>
            {t("entrevista.actualizarRespuestas")}
          </Button>
        </Box>
      </Box>
      <DashboardGuide />
      <AgendaSummary categoryNames={categoryNames} />
      {hasReminder && (
        <Box className="mlm-pair">
          <CheckInReminder latestScores={displayedScores} />
          <DecideInvite />
        </Box>
      )}
      {/*
        Rejilla «bento» (skin.css): en móvil, el radar primero (es lo más importante) y las ideas debajo; en
        escritorio, el radar a la izquierda y las ideas a la derecha; si no hay ideas, el radar ocupa todo.
        El radar espera a las ideas: si llegaran después, lo encogerían (CLS).
      */}
      <Box className="mlm-bento">
        <Box className="mlm-bento-main">
          {recommendationsQuery.isPending ? (
            <ChartsFallback minHeight={RADAR_HEIGHT} />
          ) : (
            <Suspense fallback={<ChartsFallback minHeight={RADAR_HEIGHT} />}>
              <BalanceCard latestScores={displayedScores} sessions={history.data} />
            </Suspense>
          )}
        </Box>
        <Box className="mlm-bento-side">
          <SavedIdeas categoryNames={categoryNames} />
          {/* RF-50: con todo en verde, ideas para disfrutar en lugar de mejoras. */}
          <LeisureIdeas scores={latestScores.map((latestScore) => latestScore.score)} />
          <IdeasSummary
            personalize={personalize}
            ideas={recommendations.map((recommendation) => ({
              id: recommendation.id,
              categoryId: recommendation.categoryId,
              templateKey: recommendation.templateKey,
              categoryKey: categoryLabel(recommendation.catalogId).key,
              categoryName: categoryLabel(recommendation.catalogId).name,
            }))}
          />
          {!hasReminder && <DecideInvite />}
        </Box>
      </Box>
      <Box sx={{ mt: 1 }}>
        <Typography variant="h2">
          {t("evolucion.titulo")}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t("evolucion.descripcion")}
        </Typography>
      </Box>
      <Suspense fallback={<ChartsFallback minHeight={TIMELINE_HEIGHT} />}>
        <EvolutionPanel
          latestScores={displayedScores}
          sessions={history.data}
          historyError={history.isError}
          renderCardExtra={(categoryId) => {
            const recommendation = recommendations.find((candidate) => candidate.categoryId === categoryId);
            return recommendation ? (
              <RecommendationButton recommendationId={recommendation.id} categoryId={recommendation.categoryId} categoryKey={categoryLabel(recommendation.catalogId).key} personalize={personalize} templateKey={recommendation.templateKey} categoryName={categoryLabel(recommendation.catalogId).name} />
            ) : null;
          }}
        />
      </Suspense>
      <Link component={RouterLink} to="/perfil/resultados">
        {t("evolucion.verDetalle")}
      </Link>
      <DecisionsLine />
    </Box>
  );
}
