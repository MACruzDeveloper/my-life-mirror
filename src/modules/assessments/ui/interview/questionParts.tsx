import { useState } from "react";
import { Link as RouterLink } from "react-router";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Collapse from "@mui/material/Collapse";
import IconButton from "@mui/material/IconButton";
import ToggleButton from "@mui/material/ToggleButton";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import TerrainOutlinedIcon from "@mui/icons-material/TerrainOutlined";
import VolunteerActivismOutlinedIcon from "@mui/icons-material/VolunteerActivismOutlined";
import { useTranslation } from "react-i18next";
import type { CategoryLabel } from "@modules/categories/ui/categoryLabels";
import type { CategoryDto } from "@modules/categories/ui/queries";
import { experienceOptionsFor } from "@modules/categories/domain/experienceOptions";
import { allowedTemplateKeys, situationOptionsFor } from "@modules/recommendations/domain/ideaSituations";
import { DEFAULT_THRESHOLD } from "@modules/recommendations/domain/recommendationCatalog";
import { RecommendationButton } from "@modules/recommendations/ui/RecommendationButton";
import type { RecommendationDto } from "@modules/recommendations/ui/queries";
import { SHARE_MIN_SCORE } from "../../domain/Experience";
import type { ExperienceDto, ShareOutcome } from "../queries";
import { ExperienceJournal, type ExperienceSharing, type ExperienceSuggestions, type SuggestionsAnswer } from "./ExperienceJournal";
import { ToggleRow } from "./ToggleRow";

const SCORES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export type TagFeedback = "helps" | "difficulties" | "experienceAdded" | "experienceDeleted";

/** La pregunta de una categoría, con sus ejemplos y el acceso a su página: igual en la lista (al actualizar) y en la tarjeta (la primera vez). */
export function QuestionText({ label, badge }: { label: CategoryLabel; badge?: React.ReactNode }) {
  const { t } = useTranslation();
  const [examplesOpen, setExamplesOpen] = useState(false);
  return (
    <>
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, flexWrap: "wrap" }}>
        <Typography variant="body1">{t("entrevista.pregunta", { categoria: label.name })}</Typography>
        {badge}
        {label.key && (
          <IconButton size="small" aria-label={t("entrevista.verEjemplos", { categoria: label.name })} aria-expanded={examplesOpen} onClick={() => setExamplesOpen((open) => !open)}>
            <InfoOutlinedIcon fontSize="small" />
          </IconButton>
        )}
        {/* RF-49: si la categoría tiene su propia página, un acceso a ella. */}
        {label.pageKey && (
          <Tooltip title={t("entrevista.verPagina", { categoria: label.name })}>
            <IconButton size="small" component={RouterLink} to={`/categorias/${label.pageKey}`} aria-label={t("entrevista.verPagina", { categoria: label.name })} color="secondary">
              <ArrowOutwardIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Box>
      {label.key && (
        <Collapse in={examplesOpen}>
          <Typography variant="caption" color="text.secondary">
            {t("entrevista.ejemplosTitulo")}
          </Typography>
          <Box component="ul" sx={{ m: 0, pl: 2.5, mt: 0.5 }}>
            {(t(`ejemplos.${label.key}`, { returnObjects: true }) as string[]).map((example) => (
              <Typography key={example} component="li" variant="body2">
                {example}
              </Typography>
            ))}
          </Box>
        </Collapse>
      )}
    </>
  );
}

/** Los números del 1 al 10, planos: solo el borde; el elegido, en el acento (`mlm-scale`). */
export function ScoreScale({ label, score, onPick }: { label: CategoryLabel; score?: number; onPick: (score: number) => void }) {
  const { t } = useTranslation();
  return (
    <Box role="group" aria-label={t("entrevista.puntuacionDe", { categoria: label.name })} className="mlm-scale" sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
      {SCORES.map((value) => (
        <ToggleButton
          key={value}
          value={value}
          size="small"
          selected={score === value}
          onChange={() => onPick(value)}
          sx={{ minWidth: { xs: 40, lg: 36 }, px: { lg: 1 }, "&.Mui-selected": { fontWeight: "fontWeightBold" } }}
        >
          {value}
        </ToggleButton>
      ))}
    </Box>
  );
}

export interface CategoryExtrasProps {
  category: CategoryDto;
  label: CategoryLabel;
  /** Puntuación que se ve: la cambiada en esta pantalla o, si no, la guardada. */
  score?: number;
  /** Su idea abierta (RF-18), si la tiene: la pregunta ofrece "Ideas para…". */
  recommendation?: RecommendationDto;
  /** RF-40 activo: las ideas se personalizan. */
  personalizeIdeas: boolean;
  onToggleTag: (category: CategoryDto, tag: string) => void;
  /** RF-41/RF-42/RF-44: el servidor acaba de confirmar algo de una de sus listas (para decir qué cambia). */
  tagFeedback?: TagFeedback;
  /** Cuántas veces han cambiado sus ideas en esta visita: cada cambio, un pulso en "Ideas para…". */
  ideasPulse?: number;
  /** RF-42: marcar o desmarcar una situación que se lo pone difícil. */
  onToggleDifficulty: (category: CategoryDto, situation: string) => void;
  /** RF-44: su diario de experiencias (la más reciente primero) y la recién añadida, si la hay. */
  experiences: ExperienceDto[];
  justAddedExperienceId?: string;
  onAddExperience: (categoryId: string, text: string) => Promise<boolean>;
  onDeleteExperience: (experience: ExperienceDto) => void;
  /** RF-45: pide a la IA opciones para una experiencia; solo con las sugerencias activadas. */
  onSuggestOptions?: (experience: ExperienceDto) => Promise<SuggestionsAnswer | null>;
  /** RF-45: la función existe en este despliegue (aunque el usuario no la haya activado). */
  suggestionsAvailable?: boolean;
  /** RF-43: la última puntuación guardada (no la que se está cambiando), que decide si se puede compartir. */
  savedScore?: number;
  /** RF-43: compartir o dejar de compartir una experiencia. */
  onShareExperience?: (experience: ExperienceDto) => Promise<ShareOutcome>;
  onUnshareExperience?: (experience: ExperienceDto) => void;
}

/**
 * Lo opcional de una categoría, bajo su puntuación: "¿Qué te ayuda?" (RF-41), "¿Qué te lo pone difícil?" con
 * una puntuación baja (RF-42), el diario de experiencias (RF-44) y, con una idea abierta, "Ideas para…".
 */
export function CategoryExtras({
  category,
  label,
  score,
  recommendation,
  personalizeIdeas,
  tagFeedback,
  ideasPulse = 0,
  onToggleTag,
  onToggleDifficulty,
  experiences,
  justAddedExperienceId,
  onAddExperience,
  onDeleteExperience,
  onSuggestOptions,
  suggestionsAvailable = false,
  savedScore,
  onShareExperience,
  onUnshareExperience,
}: CategoryExtrasProps) {
  const { t } = useTranslation();
  const [helpsOpen, setHelpsOpen] = useState(false);
  const [difficultiesOpen, setDifficultiesOpen] = useState(false);
  // RF-45: nunca en categorías sensibles, en las excluidas de la IA (Pareja) ni en las que no tienen listas (sin clave del catálogo).
  const suggestions: ExperienceSuggestions | undefined =
    onSuggestOptions && !category.isSensitiveData && !label.aiExcluded && label.key
      ? {
          onSuggest: onSuggestOptions,
          onAccept: (kind, key) => {
            // Como si lo tocara el usuario; si ya estaba marcada, no se desmarca.
            if (kind === "helps" && !(category.experienceTags ?? []).includes(key)) onToggleTag(category, key);
            if (kind === "difficulties" && !(category.difficultyTags ?? []).includes(key)) onToggleDifficulty(category, key);
          },
        }
      : undefined;
  // RF-43: mismas categorías que la IA (ni sensibles ni Pareja) y la misma regla que el servidor: última puntuación de 8 o más.
  const sharing: ExperienceSharing | undefined =
    onShareExperience && onUnshareExperience
      ? { canShare: !category.isSensitiveData && !label.aiExcluded && savedScore !== undefined && savedScore >= SHARE_MIN_SCORE, onShare: onShareExperience, onUnshare: onUnshareExperience }
      : undefined;
  const experienceOptions = experienceOptionsFor(label.key);
  const experienceTags = category.experienceTags ?? [];
  // RF-42: solo con una puntuación baja (el umbral por defecto de RF-18) o una idea abierta.
  const difficultyOptions = situationOptionsFor(label.key);
  const difficultyTags = category.difficultyTags ?? [];
  const asksDifficulties = difficultyOptions.length > 0 && ((score !== undefined && score < DEFAULT_THRESHOLD) || recommendation !== undefined);
  // RF-42: qué cambia de verdad al marcar una opción (sin prometer lo que no pasa: "¿Qué te ayuda?" sin IA no cambia nada visible).
  function feedbackText(kind: TagFeedback) {
    if (tagFeedback !== kind) return null;
    if (kind === "experienceAdded") return t("entrevista.experienciaGuardada");
    if (kind === "experienceDeleted") return t("entrevista.experienciaBorrada");
    if (tagFeedback === "helps" && !personalizeIdeas) return t("entrevista.guardadoSolo");
    if (!recommendation) return t("entrevista.guardadoProximasIdeas");
    return kind === "difficulties" ? t("entrevista.guardadoIdeasActualizadas") : t("entrevista.guardadoIdeasEnCuenta");
  }

  return (
    <>
      {experienceOptions.length > 0 && (
        <Box sx={{ mt: 1 }}>
          <ToggleRow icon={<VolunteerActivismOutlinedIcon />} open={helpsOpen} onToggle={() => setHelpsOpen((open) => !open)} statusText={feedbackText("helps")}>
            {experienceTags.length > 0 ? t("entrevista.queTeAyudaMarcadas", { count: experienceTags.length }) : t("entrevista.queTeAyuda")}
          </ToggleRow>
          <Collapse in={helpsOpen} unmountOnExit>
            <Typography variant="caption" color="text.secondary" component="p">
              {t("entrevista.queTeAyudaTexto")}
            </Typography>
            <Box role="group" aria-label={`${t("entrevista.queTeAyuda")} ${label.name}`} sx={{ display: "flex", flexWrap: "wrap", gap: 0.75, mt: 0.75 }}>
              {experienceOptions.map((option) => {
                const selected = experienceTags.includes(option);
                return (
                  <Chip
                    key={option}
                    label={t(`experiencias.${option}`)}
                    clickable
                    size="small"
                    color={selected ? "primary" : "default"}
                    variant={selected ? "filled" : "outlined"}
                    aria-pressed={selected}
                    onClick={() => onToggleTag(category, option)}
                  />
                );
              })}
            </Box>
          </Collapse>
        </Box>
      )}
      {asksDifficulties && (
        <Box sx={{ mt: 0.5 }}>
          <ToggleRow icon={<TerrainOutlinedIcon />} open={difficultiesOpen} onToggle={() => setDifficultiesOpen((open) => !open)} statusText={feedbackText("difficulties")}>
            {difficultyTags.length > 0 ? t("entrevista.queTeLoPoneDificilMarcadas", { count: difficultyTags.length }) : t("entrevista.queTeLoPoneDificil")}
          </ToggleRow>
          <Collapse in={difficultiesOpen} unmountOnExit>
            <Typography variant="caption" color="text.secondary" component="p">
              {t("entrevista.queTeLoPoneDificilTexto")}
            </Typography>
            <Box role="group" aria-label={`${t("entrevista.queTeLoPoneDificil")} ${label.name}`} sx={{ display: "flex", flexWrap: "wrap", gap: 0.75, mt: 0.75 }}>
              {difficultyOptions.map((situation) => {
                const selected = difficultyTags.includes(situation);
                return (
                  <Chip
                    key={situation}
                    label={t(`situaciones.${situation}`)}
                    clickable
                    size="small"
                    color={selected ? "secondary" : "default"}
                    variant={selected ? "filled" : "outlined"}
                    aria-pressed={selected}
                    onClick={() => onToggleDifficulty(category, situation)}
                  />
                );
              })}
            </Box>
          </Collapse>
        </Box>
      )}
      <ExperienceJournal
        experiences={experiences}
        justAddedId={justAddedExperienceId}
        statusText={feedbackText("experienceAdded") ?? feedbackText("experienceDeleted")}
        onAdd={(text) => onAddExperience(category.id, text)}
        onDelete={onDeleteExperience}
        suggestions={suggestions}
        suggestionsHint={suggestionsAvailable && !category.isSensitiveData && !label.aiExcluded && Boolean(label.key)}
        sharing={sharing}
      />
      {/* UX-05: con una idea abierta, las ideas están a un toque; debajo de las tres opciones de la pregunta (y cambian con "¿Qué te ayuda?" si RF-40 está activo). */}
      {recommendation && (
        <Box sx={{ mt: 1.5 }}>
          <RecommendationButton
            pulseKey={ideasPulse}
            recommendationId={recommendation.id}
            categoryId={category.id}
            categoryKey={label.key}
            personalize={personalizeIdeas}
            templateKey={recommendation.templateKey}
            categoryName={label.name}
            label={t("entrevista.ideasPara", { categoria: label.name, count: allowedTemplateKeys(label.key, difficultyTags).length })}
          />
        </Box>
      )}
    </>
  );
}
