import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import CheckIcon from "@mui/icons-material/Check";
import HeadphonesOutlinedIcon from "@mui/icons-material/HeadphonesOutlined";
import MusicNoteOutlinedIcon from "@mui/icons-material/MusicNoteOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import { useTranslation } from "react-i18next";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { mapsSearchUrl } from "@modules/adventure/domain/AdventureActivity";
import { type Instrument, type InstrumentFilters, instrumentsMatching } from "@modules/learning/domain/instruments";
import { useLearningGoalActions, useLearningGoals } from "./learningQueries";

const FILTERS = ["easyStart", "quietAtHome"] as const;
const FILTER_LABELS = { easyStart: "facil", quietAtHome: "silencio" } as const;
/** Los que se ven antes de "Ver todos", como en las aficiones: tres filas en escritorio; en móvil, menos. */
const FIRST_SHOWN = { mobile: 4, desktop: 9 };
const TIPS = ["escuelaMunicipal", "alquilar", "pocoCadaDia", "tocarConGente"] as const;

/**
 * RF-49 (Formación): "Aprender a tocar". Un catálogo de instrumentos (y la voz)
 * con lo que cuesta empezar; cada uno se apunta como reto de aprendizaje o
 * busca clases cerca en el mapa. No guarda nada propio: el reto va a "Tus retos".
 */
export function InstrumentsSection() {
  const { t } = useTranslation();
  const [filters, setFilters] = useState<InstrumentFilters>({});
  const [showAll, setShowAll] = useState(false);
  const theme = useTheme();
  const firstShown = useMediaQuery(theme.breakpoints.up("sm")) ? FIRST_SHOWN.desktop : FIRST_SHOWN.mobile;
  const matching = instrumentsMatching(filters);
  const shown = showAll ? matching : matching.slice(0, firstShown);
  const school = t("instrumentos.buscarEscuela");

  return (
    <LandingSection icon={MusicNoteOutlinedIcon} title={t("instrumentos.titulo")} intro={t("instrumentos.intro")}>
      <Box role="group" aria-label={t("instrumentos.filtros.etiqueta")} sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 2 }}>
        {FILTERS.map((filter) => (
          <Chip
            key={filter}
            label={t(`instrumentos.filtros.${FILTER_LABELS[filter]}`)}
            color={filters[filter] ? "secondary" : "default"}
            variant={filters[filter] ? "filled" : "outlined"}
            aria-pressed={filters[filter] === true}
            onClick={() => setFilters({ ...filters, [filter]: !filters[filter] })}
          />
        ))}
      </Box>
      {matching.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {t("instrumentos.ninguno")}
        </Typography>
      ) : (
        <Box component="ul" aria-label={t("instrumentos.titulo")} sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3, 1fr)" }, gap: 2 }}>
          {shown.map((instrument) => (
            <InstrumentCard key={instrument.key} instrument={instrument} />
          ))}
        </Box>
      )}
      {matching.length > firstShown && (
        <Button onClick={() => setShowAll(!showAll)} sx={{ mt: 1.5 }}>
          {showAll ? t("instrumentos.verMenos") : t("instrumentos.verMas", { total: matching.length })}
        </Button>
      )}

      <Typography variant="subtitle2" component="h3" sx={{ mt: 3, mb: 1 }}>
        {t("instrumentos.consejosTitulo")}
      </Typography>
      <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5 }}>
        {TIPS.map((tip) => (
          <Box component="li" key={tip} sx={{ p: 2, border: 1, borderColor: "divider", bgcolor: "background.paper" }}>
            <Typography variant="body2" component="h4" sx={{ fontWeight: 600, mb: 0.5 }}>
              {t(`instrumentos.consejos.${tip}.titulo`)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t(`instrumentos.consejos.${tip}.texto`)}
            </Typography>
          </Box>
        ))}
      </Box>
      <Link href={mapsSearchUrl(school)} target="_blank" rel="noopener noreferrer" variant="body2" aria-label={t("comun.buscarEnMaps", { texto: t("instrumentos.buscarEscuelaEnlace"), busqueda: school })} sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, mt: 1.5 }}>
        <PlaceOutlinedIcon fontSize="small" aria-hidden />
        {t("instrumentos.buscarEscuelaEnlace")}
      </Link>
    </LandingSection>
  );
}

function InstrumentCard({ instrument }: { instrument: Instrument }) {
  const { t } = useTranslation();
  const goals = useLearningGoals().data;
  const { addGoal } = useLearningGoalActions();
  const [sending, setSending] = useState(false);
  const name = t(`instrumentos.lista.${instrument.key}.nombre`);
  const goalTitle = t(`instrumentos.lista.${instrument.key}.reto`);
  const search = t(`instrumentos.lista.${instrument.key}.buscar`);
  // Ya apuntado si hay un reto con el mismo título, como en "Ideas para formarte".
  const added = Array.isArray(goals) && goals.some((goal) => goal.title.toLocaleLowerCase() === goalTitle.toLocaleLowerCase());

  async function handleAdd() {
    setSending(true);
    await addGoal({ kind: "instrument", title: goalTitle, status: "pending" });
    setSending(false);
  }

  return (
    <Box component="li" aria-label={name} sx={{ display: "flex", flexDirection: "column", gap: 1, p: 2, border: 1, borderColor: added ? "secondary.main" : "divider", bgcolor: "background.paper" }}>
      <Box>
        <Typography variant="subtitle2" component="h3">
          {name}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {t(`instrumentos.inicio.${instrument.start}`)} · {t(`instrumentos.presupuesto.${instrument.budget}`)}
        </Typography>
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
        {t(`instrumentos.lista.${instrument.key}.texto`)}
      </Typography>
      {instrument.quietAtHome && (
        <Typography variant="caption" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <HeadphonesOutlinedIcon fontSize="small" aria-hidden />
          {t("instrumentos.silencioso")}
        </Typography>
      )}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
        {added ? (
          <Typography variant="body2" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <CheckIcon fontSize="small" aria-hidden />
            {t("instrumentos.apuntado")}
          </Typography>
        ) : (
          <Button size="small" variant="outlined" color="secondary" onClick={() => void handleAdd()} disabled={sending || goals === undefined} aria-label={`${t("instrumentos.apuntar")}: ${name}`}>
            {t("instrumentos.apuntar")}
          </Button>
        )}
        <Link href={mapsSearchUrl(search)} target="_blank" rel="noopener noreferrer" variant="body2" aria-label={t("comun.buscarEnMaps", { texto: t("instrumentos.buscarClases"), busqueda: search })} sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
          <PlaceOutlinedIcon fontSize="small" aria-hidden />
          {t("instrumentos.buscarClases")}
        </Link>
      </Box>
    </Box>
  );
}
