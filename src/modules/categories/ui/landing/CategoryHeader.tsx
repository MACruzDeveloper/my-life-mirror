import { type ReactNode, useId, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { alpha } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router";
import { useExperiences, useLatestScores } from "@modules/assessments/ui/queries";
import { PALE_TINT, PALETTE } from "@shared/ui/theme";
import type { CategoryHero } from "../categoryHeroes";
import { useCategories } from "../queries";
import { HERO_HEIGHT, SECTION_SPACING } from "./landingLayout";
import { StripedHero } from "./StripedHero";
import { LAYOUT } from "@shared/ui/layout";

/** La altura de la imagen de cabecera (pedida por el autor: 740 px en escritorio). */
/** El alto del bloque del título, que deja abajo el sitio de las tarjetas (montadas sobre la imagen). */
const TITLE_HEIGHT = { xs: 432, md: 516 };

/** Sin sesión (UX-15) no hay tarjetas: el título baja hasta el pie de la imagen (dejando sitio a «Imagen generada con IA»), y la canción, a medio camino. */
const PUBLIC_TITLE_HEIGHT = HERO_HEIGHT;
const SONG_TOP = { xs: 208, md: 290 };
const PUBLIC_SONG_TOP = { xs: 272, md: 402 };

/**
 * Velo sobre la imagen, con el azul noche de la paleta: denso solo donde hay texto. Arriba, una franja
 * para la barra de navegación; debajo, más claro, para que se vea la imagen; donde van el título y la
 * descripción, lo justo para leerlos en la parte más clara de las doce imágenes (medido el 29 dic.: el
 * peor caso, la descripción de Economía en móvil, a 4,5:1); abajo, donde la tapan las tarjetas, claro.
 */
const HERO_VEIL = `linear-gradient(180deg, ${alpha(PALETTE.midnight, 0.62)} 0%, ${alpha(PALETTE.midnight, 0.6)} 10%, ${alpha(PALETTE.midnight, 0.36)} 22%, ${alpha(PALETTE.midnight, 0.6)} 48%, ${alpha(PALETTE.midnight, 0.6)} 60%, ${alpha(PALETTE.midnight, 0.3)} 100%)`;
/** Sin tarjetas, el texto va abajo: ahí el velo es el más denso (título a 4,5:1 y descripción a 5,3:1 en el peor caso). */
const PUBLIC_HERO_VEIL = `linear-gradient(180deg, ${alpha(PALETTE.midnight, 0.62)} 0%, ${alpha(PALETTE.midnight, 0.6)} 10%, ${alpha(PALETTE.midnight, 0.3)} 22%, ${alpha(PALETTE.midnight, 0.48)} 55%, ${alpha(PALETTE.midnight, 0.6)} 100%)`;

/** Las dos tarjetas de arriba (nota y experiencias), en un gris suave de la paleta en lugar de blanco (decisión del autor). */
const SECTION_SX = { p: 2, borderRadius: 0, border: 1, borderColor: "divider", bgcolor: PALE_TINT };
/** Las experiencias que se ven sin desplegar: la tarjeta va encima de la imagen y no debe crecer sin control. */
const EXPERIENCES_SHOWN = 2;

interface CategoryHeaderProps {
  catalogId: string;
  title: string;
  description: string;
  /** Sin ella (mientras llega la de una categoría creada desde administración), el azul noche de la paleta. */
  hero?: CategoryHero;
  song?: ReactNode;
  /** Sin sesión (UX-15), sin la nota ni las experiencias: no hay de quién. */
  personal?: boolean;
}

/**
 * RF-49: la cabecera de toda página de categoría: su imagen a todo lo ancho, detrás del título, con un
 * velo oscuro de la paleta para que el texto blanco se lea. Las tarjetas (nota y experiencias) van dentro,
 * montadas sobre la parte baja de la imagen: el bloque mide lo que la imagen o, si las tarjetas son más
 * largas, lo que ellas. Así el bloque siguiente nunca empieza encima de la imagen.
 */
export function CategoryHeader({ catalogId, title, description, hero, song, personal = true }: CategoryHeaderProps) {
  const { t } = useTranslation();
  return (
    <Box data-testid="category-hero" sx={{ position: "relative", overflow: "hidden", boxSizing: "border-box", minHeight: HERO_HEIGHT, pb: personal ? SECTION_SPACING : 0 }}>
      <Box sx={{ position: "absolute", top: 0, left: 0, right: 0, height: HERO_HEIGHT, bgcolor: "primary.main" }}>
        {hero?.strips ? (
          <StripedHero hero={hero} strips={hero.strips} />
        ) : (
          hero && (
            <picture>
              <source media="(min-width: 600px)" srcSet={hero.desktop} />
              <Box component="img" src={hero.mobile} alt="" sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
            </picture>
          )
        )}
        <Box aria-hidden sx={{ position: "absolute", inset: 0, background: personal ? HERO_VEIL : PUBLIC_HERO_VEIL }} />
        {/*
          Como en la portada: la imagen está generada con IA, y se dice. Abajo a la derecha de la imagen; en
          móvil las tarjetas la tapan por abajo, así que va arriba.
        */}
        {hero && (
          <Typography variant="caption" sx={{ position: "absolute", top: personal ? { xs: 68, md: "auto" } : "auto", bottom: personal ? { md: 8 } : 20, right: 16, px: 1, py: 0.25, borderRadius: "999px", color: "common.white", bgcolor: alpha(PALETTE.richBlack, 0.55) }}>
            {t("landing.imagenIA")}
            {hero.resemblesBrands && " *"}
          </Typography>
        )}
      </Box>
      {/* El título ocupa un alto fijo, abajo del todo, justo encima de las tarjetas: empiezan siempre a la misma altura. */}
      <Box sx={{ position: "relative", boxSizing: "border-box", height: personal ? TITLE_HEIGHT : PUBLIC_TITLE_HEIGHT, maxWidth: LAYOUT.page, mx: "auto", px: 2, pb: personal ? { xs: 3, md: 4 } : 7.5, display: "flex", flexDirection: "column", justifyContent: "flex-end", color: "common.white" }}>
        <Typography variant="display" component="h1" sx={{ mb: 1 }}>
          {title}
        </Typography>
        {/*
          La descripción y, en la misma línea a la derecha, volver a Categorías: su borde derecho coincide con
          el de las tarjetas de abajo (mismo ancho máximo y margen). Las migas se quitaron porque no se leían
          sobre la imagen: este va sobre una pastilla oscura translúcida, que se lee con cualquier foto.
        */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2 }}>
          <Typography variant="body1" sx={{ maxWidth: LAYOUT.prose }}>
            {description}
          </Typography>
          <Button
            component={RouterLink}
            to="/categorias"
            variant="onImage"
            size="small"
            startIcon={<ArrowBackIcon fontSize="small" />}
            sx={{ flexShrink: 0, borderRadius: "999px", px: 1.5, border: 0 }}
          >
            {t("paginasCategoria.volverACategorias")}
          </Button>
        </Box>
      </Box>
      {/* La canción, en el centro de la imagen: entre la cabecera de la app y el título, que nunca toca. */}
      {song && <Box sx={{ position: "absolute", top: personal ? SONG_TOP : PUBLIC_SONG_TOP, left: 0, right: 0, px: 2, transform: "translateY(-50%)", display: "flex", justifyContent: "center" }}>{song}</Box>}
      {personal && (
        <Box sx={{ position: "relative", maxWidth: LAYOUT.page, mx: "auto", px: 2, display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 2fr" }, gap: 2 }}>
          <LatestScore catalogId={catalogId} categoryName={title} />
          <DiaryEntries catalogId={catalogId} />
        </Box>
      )}
    </Box>
  );
}

/** Al acabar de leer una página de categoría, el camino de vuelta. */
export function AllCategoriesButton() {
  const { t } = useTranslation();
  return (
    <Box sx={{ maxWidth: LAYOUT.page, mx: "auto", px: 2, pb: SECTION_SPACING, display: "flex", justifyContent: "center" }}>
      <Button component={RouterLink} to="/categorias" variant="outlined" color="secondary" startIcon={<ArrowBackIcon />}>
        {t("paginasCategoria.verTodas")}
      </Button>
    </Box>
  );
}

function LatestScore({ catalogId, categoryName }: { catalogId: string; categoryName: string }) {
  const { t, i18n } = useTranslation();
  const latest = (useLatestScores().data ?? []).find((score) => score.catalogId === catalogId && score.score !== undefined);
  return (
    <Box component="section" aria-label={t("paginasCategoria.tuNota")} sx={SECTION_SX}>
      {/* El título y, a su derecha, la nota en grande. */}
      <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 2 }}>
        <Typography variant="h3" component="h2">
          {t("paginasCategoria.tuNota")}
        </Typography>
        {latest && (
          <Typography variant="stat" component="p" sx={{ color: "secondary.main" }}>
            {latest.score}
          </Typography>
        )}
      </Box>
      {latest ? (
        <>
          {latest.recordedAt && (
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {t("paginasCategoria.puntuadaEl", { fecha: new Date(latest.recordedAt).toLocaleDateString(i18n.language, { day: "numeric", month: "long", year: "numeric" }) })}
            </Typography>
          )}
          <Button component={RouterLink} to="/perfil/entrevista" size="small" variant="contained" color="secondary" sx={{ mt: 1 }}>
            {t("entrevista.actualizarRespuestas")}
          </Button>
        </>
      ) : (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ my: 1 }}>
            {t("paginasCategoria.sinNota")}
          </Typography>
          <Button component={RouterLink} to="/perfil/entrevista" size="small" variant="contained" color="secondary">
            {t("paginasCategoria.puntuar", { categoria: categoryName })}
          </Button>
        </>
      )}
    </Box>
  );
}

/**
 * Las experiencias del diario (RF-44) en esta categoría, de la más reciente a la más antigua.
 * Se ven las dos últimas; "Ver todas" despliega el resto en la misma tarjeta.
 */
function DiaryEntries({ catalogId }: { catalogId: string }) {
  const { t, i18n } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const categoryIds = new Set((useCategories().data ?? []).filter((category) => category.catalogId === catalogId).map((category) => category.id));
  const experiences = (useExperiences().data ?? []).filter((experience) => categoryIds.has(experience.categoryId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <Box component="section" aria-label={t("paginasCategoria.tusExperiencias")} sx={SECTION_SX}>
      <Typography variant="h3" component="h2">
        {t("paginasCategoria.tusExperiencias")}
      </Typography>
      {experiences.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {t("paginasCategoria.sinExperiencias")}
        </Typography>
      ) : (
        <>
          <Box component="ul" id={listId} sx={{ listStyle: "none", m: 0, mt: 1, p: 0, display: "flex", flexDirection: "column", gap: 1.5 }}>
            {(expanded ? experiences : experiences.slice(0, EXPERIENCES_SHOWN)).map((experience) => (
              <Box component="li" key={experience.id} sx={{ borderLeft: 3, borderColor: "primary.main", pl: 1.5 }}>
                <Typography variant="caption" color="text.secondary" component="p">
                  {new Date(experience.createdAt).toLocaleDateString(i18n.language, { day: "numeric", month: "long", year: "numeric" })}
                </Typography>
                <Typography variant="body2" sx={{ whiteSpace: "pre-line", overflowWrap: "anywhere" }}>
                  {experience.text}
                </Typography>
              </Box>
            ))}
          </Box>
          {experiences.length > EXPERIENCES_SHOWN && (
            <Button size="small" aria-expanded={expanded} aria-controls={listId} onClick={() => setExpanded((current) => !current)} sx={{ mt: 1, px: 0.5 }}>
              {expanded ? t("paginasCategoria.verMenos") : t("paginasCategoria.verTodasExperiencias", { count: experiences.length })}
            </Button>
          )}
        </>
      )}
    </Box>
  );
}
