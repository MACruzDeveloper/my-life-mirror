import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import SportsGymnasticsIcon from "@mui/icons-material/SportsGymnastics";
import { useTranslation } from "react-i18next";
import { useProfile } from "@modules/accounts/ui/queries";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { type ChoiceEffect, ChoiceFeedback } from "@modules/categories/ui/landing/ChoiceFeedback";
import { type Sport, ageOn, rankSports } from "@modules/sport/domain/sportRanking";
import { SportIcon } from "./sportIcons";
import { useSportProfile } from "./sportQueries";
import { StartingPoint } from "./StartingPoint";

const FILTERS = ["todos", "group", "solo", "water", "outdoor", "home", "adapted"] as const;
type Filter = (typeof FILTERS)[number];

/** Los que se ven antes de "Ver todos": dos filas en escritorio, una columna corta en móvil. */
const FIRST_SHOWN = 6;
/** Los primeros, cuando hay respuestas y ningún filtro, llevan "Encaja con lo que buscas". */
const BEST_FITS = 3;

/** La lista de deportes, a la que lleva la respuesta al punto de partida. */
const SPORTS_ANCHOR = "deporte-lista";

function matches(sport: Sport, filter: Filter): boolean {
  if (filter === "todos") return true;
  if (filter === "group" || filter === "solo") return sport.company === filter || sport.company === "both";
  if (filter === "adapted") return sport.adapted;
  return sport.places.includes(filter);
}

/**
 * RF-49 (Deporte): "Encuentra tu deporte". El punto de partida y el catálogo,
 * ordenado por lo que la persona busca y su edad (del perfil, si la puso), sin
 * quitar ninguno. Nunca un consejo médico: un aviso neutro para quien tenga dolor
 * o una lesión.
 */
export function SportFinderSection() {
  const { t } = useTranslation();
  const sportProfile = useSportProfile();
  const birthDate = useProfile().data?.birthDate;
  const [filter, setFilter] = useState<Filter>("todos");
  const [showAll, setShowAll] = useState(false);
  // Al guardar el punto de partida, decir que los deportes se han ordenado y llevar a ellos.
  const [effect, setEffect] = useState<ChoiceEffect | null>(null);
  const answers = sportProfile.data ?? undefined;
  const ranked = rankSports({ profile: answers, age: ageOn(birthDate, new Date()) }).filter((sport) => matches(sport, filter));
  const shown = showAll ? ranked : ranked.slice(0, FIRST_SHOWN);
  const highlight = answers !== undefined && filter === "todos";

  return (
    <LandingSection icon={SportsGymnasticsIcon} title={t("deporte.titulo")} intro={t("deporte.intro")}>
      <Box sx={{ border: 1, borderColor: "divider", bgcolor: "background.paper", p: 2.5, mb: 2 }}>
        {sportProfile.isPending ? <Skeleton variant="rectangular" height={48} /> : <StartingPoint key={String(sportProfile.data === null)} saved={sportProfile.data ?? null} onSaved={() => setEffect({ message: t("deporte.partida.respuesta"), target: SPORTS_ANCHOR, linkLabel: t("deporte.partida.verDeportes") })} />}
        {effect && <ChoiceFeedback failed={false} errorText="" effect={effect} />}
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {t("deporte.aviso")}
      </Typography>
      <Box role="group" aria-label={t("deporte.filtros.etiqueta")} sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 2 }}>
        {FILTERS.map((option) => (
          <Chip
            key={option}
            label={t(`deporte.filtros.${option}`)}
            color={filter === option ? "secondary" : "default"}
            variant={filter === option ? "filled" : "outlined"}
            aria-pressed={filter === option}
            onClick={() => setFilter(option)}
          />
        ))}
      </Box>
      {filter === "adapted" && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {t("deporte.adaptadoInfo")}
        </Typography>
      )}
      {ranked.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {t("deporte.ninguno")}
        </Typography>
      ) : (
        <Box component="ul" id={SPORTS_ANCHOR} aria-label={t("deporte.titulo")} sx={{ scrollMarginTop: 160, listStyle: "none", m: 0, p: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3, 1fr)" }, gap: 1.5 }}>
          {shown.map((sport, index) => (
            <SportCard key={sport.key} sport={sport} bestFit={highlight && index < BEST_FITS} />
          ))}
        </Box>
      )}
      {ranked.length > FIRST_SHOWN && (
        <Button onClick={() => setShowAll(!showAll)} sx={{ mt: 1.5 }}>
          {showAll ? t("deporte.verMenos") : t("deporte.verTodos", { count: ranked.length })}
        </Button>
      )}
    </LandingSection>
  );
}

function SportCard({ sport, bestFit }: { sport: Sport; bestFit: boolean }) {
  const { t } = useTranslation();
  const traits = [t(`deporte.rasgos.${sport.company}`), t(`deporte.rasgos.impacto.${sport.impact}`), ...(sport.adapted ? [t("deporte.rasgos.adaptado")] : [])];
  return (
    <Box component="li" sx={{ p: 2, border: 1, borderColor: bestFit ? "secondary.main" : "divider", bgcolor: "background.paper", display: "flex", flexDirection: "column", gap: 0.75 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <SportIcon sportKey={sport.key} />
        <Typography variant="body1" component="h3" sx={{ fontWeight: 600 }}>
          {t(`deporte.deportes.${sport.key}.nombre`)}
        </Typography>
      </Box>
      {bestFit && (
        <Typography variant="caption" sx={{ color: "secondary.main", fontWeight: 600 }}>
          {t("deporte.encaja")}
        </Typography>
      )}
      <Typography variant="caption" color="text.secondary">
        {traits.join(" · ")}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {t(`deporte.deportes.${sport.key}.empezar`)}
      </Typography>
    </Box>
  );
}
