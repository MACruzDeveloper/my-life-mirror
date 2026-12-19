import { type ReactNode, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import EventNoteOutlinedIcon from "@mui/icons-material/EventNoteOutlined";
import { Link as RouterLink } from "react-router";
import { useTranslation } from "react-i18next";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { MapsLink } from "@modules/categories/ui/landing/InfoCards";
import { ForYouTag } from "@modules/categories/ui/landing/ChoiceFeedback";
import { ADVENTURE_ACTIVITIES } from "@modules/adventure/domain/AdventureActivity";
import { AdventureWishCard } from "@modules/adventure/ui/AdventureWishCard";
import { HOBBIES } from "@modules/hobbies/domain/Hobby";
import type { HobbyMarkKind } from "@modules/hobbies/domain/HobbyMark";
import { HobbyCard } from "@modules/hobbies/ui/HobbiesSection";
import { hobbyIcon } from "@modules/hobbies/ui/hobbyIcons";
import { useHobbyMarks, useSetHobbyMark } from "@modules/hobbies/ui/hobbyQueries";
import type { ChildrenAnswer } from "@modules/family/domain/FamilyProfile";
import { type FamilyPlanCard, familyPlansFor } from "@modules/family/domain/familyPlans";
import { familyPlanIcon } from "./familyPlanIcons";
import { FAMILY_PLANS_ANCHOR } from "./familyAnchors";

const FILTERS = ["todos", "conPeques", "entreAdultos", "enCasa", "fuera", "aDistancia"] as const;
type Filter = (typeof FILTERS)[number];

/** Los que se ven antes de "Ver todos", como en las aficiones. */
const FIRST_SHOWN = { mobile: 4, desktop: 9 };

function matches(plan: FamilyPlanCard, filter: Filter): boolean {
  if (filter === "conPeques") return plan.audience !== "adults";
  if (filter === "entreAdultos") return plan.audience !== "kids";
  if (filter === "enCasa") return plan.place === "home";
  if (filter === "fuera") return plan.place === "out";
  if (filter === "aDistancia") return plan.distance;
  return true;
}

/**
 * RF-49 (Familia): "Planes en familia". Los propios y los de Vida social y
 * Aventura que también encajan aquí (`alsoIn`): esos llevan sus marcas, que se
 * guardan en su página y se ven en las dos. Con hijos, primero lo que vale con
 * peques; sin hijos, lo de peques al final. Nunca se esconde ninguno.
 */
export function FamilyPlansSection({ childrenAnswer }: { childrenAnswer: ChildrenAnswer | undefined }) {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<Filter>("todos");
  const [showAll, setShowAll] = useState(false);
  const theme = useTheme();
  const firstShown = useMediaQuery(theme.breakpoints.up("sm")) ? FIRST_SHOWN.desktop : FIRST_SHOWN.mobile;
  const marks = useHobbyMarks().data ?? [];
  const setHobbyMark = useSetHobbyMark();
  const filtered = familyPlansFor(childrenAnswer).filter((plan) => matches(plan, filter));
  const shown = showAll ? filtered : filtered.slice(0, firstShown);
  const markOf = (key: string) => marks.find((saved) => saved.hobbyKey === key)?.mark;
  // Lo que sube por la respuesta lleva "Para ti", y la introducción dice qué va primero.
  const forYou: FamilyPlanCard["audience"] | undefined = childrenAnswer === "yes" ? "kids" : childrenAnswer === "no" ? "adults" : undefined;
  const intro = forYou ? `${t("familia.planes.intro")} ${t(forYou === "kids" ? "familia.planes.ordenConPeques" : "familia.planes.ordenAdultos")}` : t("familia.planes.intro");

  function card(plan: FamilyPlanCard) {
    if (plan.source === "adventure") {
      const activity = ADVENTURE_ACTIVITIES.find((item) => item.key === plan.key);
      return activity && <AdventureWishCard key={plan.key} activity={activity} />;
    }
    if (plan.source === "hobby") {
      const hobby = HOBBIES.find((item) => item.key === plan.key);
      if (!hobby) return null;
      const Icon = hobbyIcon(hobby.key);
      const current = markOf(hobby.key);
      return (
        <HobbyCard
          key={plan.key}
          hobby={hobby}
          icon={<Icon color="secondary" aria-hidden />}
          mark={current}
          onToggle={(mark: HobbyMarkKind) => void setHobbyMark(hobby.key, current === mark ? null : mark)}
          origin={
            <Link component={RouterLink} to="/categorias/vidaSocial" color="inherit">
              {t("aficiones.deVidaSocial")}
            </Link>
          }
        />
      );
    }
    const Icon = familyPlanIcon(plan.key);
    return <OwnPlanCard key={plan.key} plan={plan} icon={<Icon color="secondary" aria-hidden />} forYou={forYou !== undefined && plan.audience === forYou} />;
  }

  return (
    <LandingSection id={FAMILY_PLANS_ANCHOR} icon={EventNoteOutlinedIcon} title={t("familia.planes.titulo")} intro={intro}>
      <Box role="group" aria-label={t("familia.planes.filtros.etiqueta")} sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 2 }}>
        {FILTERS.map((option) => (
          <Chip key={option} label={t(`familia.planes.filtros.${option}`)} color={filter === option ? "secondary" : "default"} variant={filter === option ? "filled" : "outlined"} aria-pressed={filter === option} onClick={() => setFilter(option)} />
        ))}
      </Box>
      {filtered.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {t("familia.planes.ninguno")}
        </Typography>
      ) : (
        <Box component="ul" aria-label={t("familia.planes.titulo")} sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3, 1fr)" }, gap: 2 }}>
          {shown.map(card)}
        </Box>
      )}
      {filtered.length > firstShown && (
        <Button onClick={() => setShowAll(!showAll)} sx={{ mt: 1.5 }}>
          {showAll ? t("familia.planes.verMenos") : t("familia.planes.verMas", { total: filtered.length })}
        </Button>
      )}
    </LandingSection>
  );
}

function OwnPlanCard({ plan, icon, forYou }: { plan: FamilyPlanCard; icon: ReactNode; forYou: boolean }) {
  const { t } = useTranslation();
  const name = t(`familia.planes.lista.${plan.key}.nombre`);
  return (
    <Box component="li" aria-label={name} sx={{ display: "flex", flexDirection: "column", gap: 1, p: 2, border: 1, borderColor: forYou ? "secondary.main" : "divider", borderRadius: 2, bgcolor: "background.paper" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        {icon}
        <Box>
          <Typography variant="subtitle2" component="h3">
            {name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t(`familia.planes.audiencia.${plan.audience}`)} · {t(`familia.planes.lugar.${plan.place}`)}
          </Typography>
          {forYou && (
            <Box>
              <ForYouTag />
            </Box>
          )}
        </Box>
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
        {t(`familia.planes.lista.${plan.key}.texto`)}
      </Typography>
      {plan.search && <MapsLink query={t(`familia.planes.lista.${plan.key}.buscar`)} label={t("familia.planes.buscar")} />}
    </Box>
  );
}
