import { type CSSProperties, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import Chip from "@mui/material/Chip";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import ParaglidingIcon from "@mui/icons-material/Paragliding";
import StarIcon from "@mui/icons-material/Star";
import { useTranslation } from "react-i18next";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { ADVENTURE_ACTIVITIES, type AdventureActivity } from "@modules/adventure/domain/AdventureActivity";
import { ActivityThumb } from "./activityThumbs";
import { ActivityDialog } from "./ActivityDialog";
import { useAdventureWishes } from "./adventureQueries";

/** Oculto a la vista, pero lo lee un lector de pantalla. */
const VISUALLY_HIDDEN = { position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" } as const;

const FILTERS = ["todas", "favoritas", "air", "water", "land", "snow", "calm", "high"] as const;
type Filter = (typeof FILTERS)[number];

/** Las que se ven antes de "Ver todas": tres filas de cuatro en escritorio; en móvil, menos, para no alargar la página. */
const FIRST_SHOWN = { mobile: 6, desktop: 12 };

function matches(activity: AdventureActivity, filter: Filter, wishes: readonly string[]): boolean {
  if (filter === "todas") return true;
  if (filter === "favoritas") return wishes.includes(activity.key);
  if (filter === "calm" || filter === "high") return activity.thrill === filter;
  return activity.element === filter;
}

/**
 * RF-49 (Aventura): "Experiencias para probar". Un masonry con el catálogo
 * (de 2 a 4 columnas); cada tarjeta abre una ventana con qué necesitas, qué mirar
 * antes de reservar y una búsqueda en el mapa. Las marcadas con "Quiero
 * probarlo" se destacan y tienen su filtro.
 */
export function ActivitiesSection() {
  const { t } = useTranslation();
  const wishes = useAdventureWishes().data ?? [];
  const [filter, setFilter] = useState<Filter>("todas");
  const [showAll, setShowAll] = useState(false);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const theme = useTheme();
  const firstShown = useMediaQuery(theme.breakpoints.up("sm")) ? FIRST_SHOWN.desktop : FIRST_SHOWN.mobile;
  const filtered = ADVENTURE_ACTIVITIES.filter((activity) => matches(activity, filter, wishes));
  const shown = showAll ? filtered : filtered.slice(0, firstShown);
  const open = ADVENTURE_ACTIVITIES.find((activity) => activity.key === openKey);

  return (
    <LandingSection icon={ParaglidingIcon} title={t("aventura.titulo")} intro={t("aventura.intro")}>
      <Box role="group" aria-label={t("aventura.filtros.etiqueta")} sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 2 }}>
        {FILTERS.map((option) => (
          <Chip
            key={option}
            label={t(`aventura.filtros.${option}`)}
            icon={option === "favoritas" ? <StarIcon /> : undefined}
            color={filter === option ? "secondary" : "default"}
            variant={filter === option ? "filled" : "outlined"}
            aria-pressed={filter === option}
            onClick={() => setFilter(option)}
          />
        ))}
      </Box>
      {filtered.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {filter === "favoritas" ? t("aventura.sinFavoritas") : t("aventura.ninguna")}
        </Typography>
      ) : (
        // Masonry con columnas de CSS: cada tarjeta, entera en su columna.
        <ul className="mlm-activities" aria-label={t("aventura.titulo")} style={{ "--mlm-accent": theme.palette.secondary.main } as CSSProperties}>
          {shown.map((activity) => (
            <ActivityCard key={activity.key} activity={activity} wished={wishes.includes(activity.key)} onOpen={() => setOpenKey(activity.key)} />
          ))}
        </ul>
      )}
      {filtered.length > firstShown && (
        <Button onClick={() => setShowAll(!showAll)} sx={{ mt: 1.5 }}>
          {showAll ? t("aventura.verMenos") : t("aventura.verTodas", { count: filtered.length })}
        </Button>
      )}
      {open && <ActivityDialog activity={open} index={ADVENTURE_ACTIVITIES.indexOf(open)} wished={wishes.includes(open.key)} onClose={() => setOpenKey(null)} />}
    </LandingSection>
  );
}

/** El HTML de cada tarjeta; los estilos, en `src/shared/ui/css/skin.css` (clases `mlm-activity…`). */
function ActivityCard({ activity, wished, onOpen }: { activity: AdventureActivity; wished: boolean; onOpen: () => void }) {
  const { t } = useTranslation();
  return (
    <li className="mlm-activity">
      <ButtonBase onClick={onOpen} className={wished ? "mlm-activity__button mlm-activity--wished" : "mlm-activity__button"}>
        <span className="mlm-activity__media">
          <ActivityThumb activity={activity} index={ADVENTURE_ACTIVITIES.indexOf(activity)} />
          <span className="mlm-activity__overlay" aria-hidden>
            <span className="mlm-activity__plus">
              <AddIcon />
            </span>
          </span>
        </span>
        {wished && (
          // Solo la estrella, para no tapar la imagen; el texto, para quien usa un lector de pantalla.
          <span className="mlm-activity__star">
            <StarIcon sx={{ fontSize: 18 }} aria-hidden />
            <Box component="span" sx={VISUALLY_HIDDEN}>
              {t("aventura.marcada")}
            </Box>
          </span>
        )}
        <span className="mlm-activity__info">
          <Typography variant="body2" component="span" sx={{ display: "block", fontWeight: 600 }}>
            {t(`aventura.actividades.${activity.key}.nombre`)}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t(`aventura.emocion.${activity.thrill}`)} · {t(`aventura.precio.${activity.price}`)}
          </Typography>
        </span>
      </ButtonBase>
    </li>
  );
}
