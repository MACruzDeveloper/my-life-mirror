import { type ReactNode, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import InterestsOutlinedIcon from "@mui/icons-material/InterestsOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import { useTranslation } from "react-i18next";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { ADVENTURE_ACTIVITIES, mapsSearchUrl } from "@modules/adventure/domain/AdventureActivity";
import { AdventureWishCard } from "@modules/adventure/ui/AdventureWishCard";
import { useAdventureWishes } from "@modules/adventure/ui/adventureQueries";
import { HOBBIES, type Hobby } from "@modules/hobbies/domain/Hobby";
import type { HobbyMarkKind } from "@modules/hobbies/domain/HobbyMark";
import { hobbyIcon } from "./hobbyIcons";
import { type HobbyMarkView, useHobbyMarks, useSetHobbyMark } from "./hobbyQueries";

const FILTERS = ["todas", "meGusta", "quieroProbar", "home", "out", "conGente"] as const;
type Filter = (typeof FILTERS)[number];

/** Las que se ven antes de "Ver todas": tres filas en escritorio; en móvil, menos, para no alargar la página. */
const FIRST_SHOWN = { mobile: 4, desktop: 9 };

/** Las de Aventura que también son ocio en grupo (`alsoIn`, p. ej. la sala de escape): fuera, con gente y su "Quiero probarlo". */
const SHARED_ADVENTURE = ADVENTURE_ACTIVITIES.filter((activity) => activity.alsoIn?.includes("vidaSocial"));

function matchesAdventure(filter: Filter, wished: boolean): boolean {
  if (filter === "quieroProbar") return wished;
  return filter === "todas" || filter === "out" || filter === "conGente";
}

function matches(hobby: Hobby, filter: Filter, mark: HobbyMarkKind | undefined): boolean {
  if (filter === "todas") return true;
  if (filter === "meGusta") return mark === "likes";
  if (filter === "quieroProbar") return mark === "wantsToTry";
  if (filter === "conGente") return hobby.company !== "alone";
  return hobby.place === filter;
}

/**
 * RF-49 (Vida social): "Tus aficiones", el ocio de la página. Un catálogo de
 * aficiones (sin las de Deporte ni Aventura); cada una se puede marcar como
 * "Me gusta" o "Quiero probar" y buscar un grupo cerca en el mapa, que es lo
 * que la une con la vida social.
 */
export function HobbiesSection() {
  const { t } = useTranslation();
  const marks = useHobbyMarks().data ?? [];
  const setHobbyMark = useSetHobbyMark();
  const [filter, setFilter] = useState<Filter>("todas");
  const [showAll, setShowAll] = useState(false);
  const [failed, setFailed] = useState(false);
  const theme = useTheme();
  const firstShown = useMediaQuery(theme.breakpoints.up("sm")) ? FIRST_SHOWN.desktop : FIRST_SHOWN.mobile;
  const markOf = (key: string) => marks.find((saved: HobbyMarkView) => saved.hobbyKey === key)?.mark;
  const wishes = useAdventureWishes().data ?? [];
  const filtered = [
    ...HOBBIES.filter((hobby) => matches(hobby, filter, markOf(hobby.key))).map((hobby) => ({ kind: "hobby" as const, hobby })),
    ...SHARED_ADVENTURE.filter((activity) => matchesAdventure(filter, wishes.includes(activity.key))).map((activity) => ({ kind: "adventure" as const, activity })),
  ];
  const shown = showAll ? filtered : filtered.slice(0, firstShown);

  async function toggle(hobbyKey: string, mark: HobbyMarkKind) {
    setFailed(false);
    const saved = await setHobbyMark(hobbyKey, markOf(hobbyKey) === mark ? null : mark);
    if (!saved) setFailed(true);
  }

  return (
    <LandingSection icon={InterestsOutlinedIcon} title={t("aficiones.titulo")} intro={t("aficiones.intro")}>
      <Box role="group" aria-label={t("aficiones.filtros.etiqueta")} sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 2 }}>
        {FILTERS.map((option) => (
          <Chip
            key={option}
            label={t(`aficiones.filtros.${option}`)}
            color={filter === option ? "secondary" : "default"}
            variant={filter === option ? "filled" : "outlined"}
            aria-pressed={filter === option}
            onClick={() => setFilter(option)}
          />
        ))}
      </Box>
      {failed && (
        <Typography role="alert" variant="body2" color="error" sx={{ mb: 1 }}>
          {t("aficiones.error")}
        </Typography>
      )}
      {filtered.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {t("aficiones.ninguna")}
        </Typography>
      ) : (
        <Box component="ul" aria-label={t("aficiones.titulo")} sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3, 1fr)" }, gap: 2 }}>
          {shown.map((item) => {
            if (item.kind === "adventure") return <AdventureWishCard key={item.activity.key} activity={item.activity} />;
            const { hobby } = item;
            const Icon = hobbyIcon(hobby.key);
            return <HobbyCard key={hobby.key} hobby={hobby} icon={<Icon color="secondary" aria-hidden />} mark={markOf(hobby.key)} onToggle={(mark) => void toggle(hobby.key, mark)} />;
          })}
        </Box>
      )}
      {filtered.length > firstShown && (
        <Button onClick={() => setShowAll(!showAll)} sx={{ mt: 1.5 }}>
          {showAll ? t("aficiones.verMenos") : t("aficiones.verMas", { total: filtered.length })}
        </Button>
      )}
    </LandingSection>
  );
}

/** `origin`: desde otra página (`alsoIn`), de dónde viene; las marcas son las mismas, guardadas en Vida social. */
export function HobbyCard({ hobby, icon, mark, onToggle, origin }: { hobby: Hobby; icon: ReactNode; mark: HobbyMarkKind | undefined; onToggle: (mark: HobbyMarkKind) => void; origin?: ReactNode }) {
  const { t } = useTranslation();
  const name = t(`aficiones.lista.${hobby.key}.nombre`);
  const search = t(`aficiones.lista.${hobby.key}.buscar`);
  return (
    <Box
      component="li"
      aria-label={name}
      sx={{ display: "flex", flexDirection: "column", gap: 1, p: 2, border: 1, borderColor: mark ? "secondary.main" : "divider", bgcolor: "background.paper" }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        {icon}
        <Box>
          <Typography variant="subtitle2" component="h3">
            {name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t(`aficiones.lugar.${hobby.place}`)} · {t(`aficiones.compania.${hobby.company}`)}
            {origin && <> · {origin}</>}
          </Typography>
        </Box>
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
        {t(`aficiones.lista.${hobby.key}.descripcion`)}
      </Typography>
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
        <Chip
          size="small"
          icon={mark === "likes" ? <FavoriteIcon /> : <FavoriteBorderIcon />}
          label={t("aficiones.meGusta")}
          color={mark === "likes" ? "secondary" : "default"}
          variant={mark === "likes" ? "filled" : "outlined"}
          aria-pressed={mark === "likes"}
          onClick={() => onToggle("likes")}
        />
        <Chip
          size="small"
          icon={mark === "wantsToTry" ? <StarIcon /> : <StarBorderIcon />}
          label={t("aficiones.quieroProbar")}
          color={mark === "wantsToTry" ? "secondary" : "default"}
          variant={mark === "wantsToTry" ? "filled" : "outlined"}
          aria-pressed={mark === "wantsToTry"}
          onClick={() => onToggle("wantsToTry")}
        />
      </Box>
      <Link
        href={mapsSearchUrl(search)}
        target="_blank"
        rel="noopener noreferrer"
        variant="body2"
        aria-label={t("comun.buscarEnMaps", { texto: t("aficiones.buscar"), busqueda: search })}
        sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, alignSelf: "flex-start" }}
      >
        <PlaceOutlinedIcon fontSize="small" aria-hidden />
        {t("aficiones.buscar")}
      </Link>
    </Box>
  );
}
