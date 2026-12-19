import { createElement, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import LightbulbOutlinedIcon from "@mui/icons-material/LightbulbOutlined";
import { useTranslation } from "react-i18next";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { MapsLink } from "@modules/categories/ui/landing/InfoCards";
import { ForYouTag } from "@modules/categories/ui/landing/ChoiceFeedback";
import { isInSeason } from "@modules/categories/ui/songSeason";
import type { VolunteerCause } from "@modules/volunteering/domain/VolunteerProfile";
import { type HelpIdea, helpIdeasFor } from "@modules/volunteering/domain/helpIdeas";
import { helpIdeaIcon } from "./helpIdeaIcons";
import { HELP_IDEAS_ANCHOR } from "./volunteeringAnchors";

const FILTERS = ["todas", "navidad", "unaVez", "regular", "conPeques", "desdeCasa"] as const;
type Filter = (typeof FILTERS)[number];

/** Cuándo se ve lo de "Estas fiestas": de mediados de noviembre a Reyes, cuando la gente busca algo para Navidad. */
const CHRISTMAS = { from: { month: 11, day: 15 }, to: { month: 1, day: 6 } };

/** Las que se ven antes de "Ver todas", como en los planes de Familia. */
const FIRST_SHOWN = { mobile: 4, desktop: 9 };

function matches(idea: HelpIdea, filter: Filter): boolean {
  if (filter === "navidad") return idea.christmas === true;
  if (filter === "unaVez") return idea.commitment === "once";
  if (filter === "regular") return idea.commitment === "regular";
  if (filter === "conPeques") return idea.withKids === true;
  if (filter === "desdeCasa") return idea.place === "home";
  return true;
}

/**
 * RF-49 (Voluntariado): "Ideas para ayudar". Cosas que se pueden hacer de
 * verdad, primero las de las causas que le mueven. En Navidad, el aviso de que
 * los comedores sociales suelen estar completos y el filtro "Estas fiestas"
 * (el caso que motivó el bloque, decisión del autor del 19 dic. 2026).
 */
export function HelpIdeasSection({ causes, now = new Date() }: { causes: readonly VolunteerCause[]; now?: Date }) {
  const { t, i18n } = useTranslation();
  const christmas = isInSeason(now, CHRISTMAS);
  const [filter, setFilter] = useState<Filter>("todas");
  const [showAll, setShowAll] = useState(false);
  const theme = useTheme();
  const firstShown = useMediaQuery(theme.breakpoints.up("sm")) ? FIRST_SHOWN.desktop : FIRST_SHOWN.mobile;
  const filtered = helpIdeasFor(causes).filter((idea) => matches(idea, filter));
  const shown = showAll ? filtered : filtered.slice(0, firstShown);
  // Con causas marcadas, la introducción dice cuáles van primero, y sus tarjetas llevan "Para ti".
  const intro =
    causes.length > 0 ? t("voluntariado.ideas.introCausas", { causas: new Intl.ListFormat(i18n.language, { type: "conjunction" }).format(causes.map((cause) => t(`voluntariado.situacion.causas.${cause}`))) }) : t("voluntariado.ideas.intro");

  return (
    <LandingSection id={HELP_IDEAS_ANCHOR} icon={LightbulbOutlinedIcon} title={t("voluntariado.ideas.titulo")} intro={intro}>
      {christmas && (
        <Alert severity="info" sx={{ mb: 2 }}>
          {t("voluntariado.ideas.navidadAviso")}
        </Alert>
      )}
      <Box role="group" aria-label={t("voluntariado.ideas.filtros.etiqueta")} sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 2 }}>
        {FILTERS.filter((option) => christmas || option !== "navidad").map((option) => (
          <Chip
            key={option}
            label={t(`voluntariado.ideas.filtros.${option}`)}
            color={filter === option ? "secondary" : "default"}
            variant={filter === option ? "filled" : "outlined"}
            aria-pressed={filter === option}
            onClick={() => setFilter(option)}
          />
        ))}
      </Box>
      {filtered.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {t("voluntariado.ideas.ninguna")}
        </Typography>
      ) : (
        <Box component="ul" aria-label={t("voluntariado.ideas.titulo")} sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3, 1fr)" }, gap: 2 }}>
          {shown.map((idea) => (
            <HelpIdeaCard key={idea.key} idea={idea} forYou={idea.causes.some((cause) => causes.includes(cause))} />
          ))}
        </Box>
      )}
      {filtered.length > firstShown && (
        <Button onClick={() => setShowAll(!showAll)} sx={{ mt: 1.5 }}>
          {showAll ? t("voluntariado.ideas.verMenos") : t("voluntariado.ideas.verMas", { total: filtered.length })}
        </Button>
      )}
    </LandingSection>
  );
}

function HelpIdeaCard({ idea, forYou }: { idea: HelpIdea; forYou: boolean }) {
  const { t } = useTranslation();
  const name = t(`voluntariado.ideas.lista.${idea.key}.nombre`);
  const details = [t(`voluntariado.ideas.compromiso.${idea.commitment}`), t(`voluntariado.ideas.lugar.${idea.place}`), ...(idea.withKids ? [t("voluntariado.ideas.conPeques")] : [])];
  return (
    <Box component="li" aria-label={name} sx={{ display: "flex", flexDirection: "column", gap: 1, p: 2, border: 1, borderColor: forYou ? "secondary.main" : "divider", borderRadius: 2, bgcolor: "background.paper" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        {createElement(helpIdeaIcon(idea.key), { color: "secondary", "aria-hidden": true })}
        <Box>
          <Typography variant="subtitle2" component="h3">
            {name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {details.join(" · ")}
          </Typography>
          {forYou && (
            <Box>
              <ForYouTag />
            </Box>
          )}
        </Box>
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
        {t(`voluntariado.ideas.lista.${idea.key}.texto`)}
      </Typography>
      {idea.search && <MapsLink query={t(`voluntariado.ideas.lista.${idea.key}.buscar`)} label={t("voluntariado.ideas.buscar")} />}
    </Box>
  );
}
