import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ChecklistIcon from "@mui/icons-material/Checklist";
import PersonAddOutlinedIcon from "@mui/icons-material/PersonAddOutlined";
import { useTranslation } from "react-i18next";
import { Link as RouterLink, useParams } from "react-router";
import type { Locale } from "@shared/domain/locales";
import { ScrollToTopButton } from "@shared/ui/components/ScrollToTopButton";
import { LAYOUT } from "@shared/ui/layout";
import { useCategoryLabel } from "./categoryLabels";
import { CATEGORY_HEROES } from "./categoryHeroes";
import { CATEGORY_MEDIA, categorySong, familyMedia } from "./categoryMedia";
import { categoryPageKey, hasCategoryPage } from "./categoryPages";
import { BrandNotice } from "./landing/BrandNotice";
import { AllCategoriesButton, CategoryHeader } from "./landing/CategoryHeader";
import { ConnectedSection } from "./landing/ConnectedSection";
import { ExploreSection } from "./landing/ExploreSection";
import { HeroSong } from "./landing/HeroSong";
import { HeroPlaceholder } from "./landing/HeroPlaceholder";
import { LandingSection } from "./landing/LandingSection";
import { MediaBanner, MediaBannerPlaceholder } from "./landing/MediaBanner";
import { VideosSection } from "./landing/VideosSection";
import { useCategoryLabelsQuery, useLandingContent } from "./queries";
import { PageMeta } from "@shared/ui/components/PageMeta";

/**
 * UX-15: la página de una categoría sin sesión, en la misma dirección. Lo común: la cabecera
 * (imagen, título, descripción y canción), qué se puede hacer en ella, el bloque de vídeo o
 * imagen con su frase, los vídeos y podcasts, «Para explorar» y las páginas relacionadas; y
 * una invitación a crear la cuenta. Nada que lea o guarde datos de una persona: solo llama a
 * endpoints públicos (textos del catálogo, contenido de la página y vídeos).
 */
export function PublicCategoryPage() {
  const { t, i18n } = useTranslation();
  const { key = "" } = useParams();
  const labels = useCategoryLabelsQuery();
  const landing = useLandingContent(key);
  const { categoryLabel } = useCategoryLabel();

  if (labels.isPending) return <HeroPlaceholder />;

  const entries = Array.isArray(labels.data) ? labels.data : [];
  const standard = hasCategoryPage(key);
  // Una estándar, por su clave; una creada desde administración con su página publicada (ADM-06), por su id del catálogo.
  const entry = standard ? entries.find((candidate) => candidate.key === key) : entries.find((candidate) => !candidate.key && candidate.catalogId === key && categoryPageKey(candidate));
  if (!entry) {
    return (
      <Box sx={{ maxWidth: LAYOUT.page, mx: "auto", pt: { xs: 9, sm: 10 }, px: 2 }}>
        <Typography variant="body1" gutterBottom>
          {t("paginasCategoria.sinPagina")}
        </Typography>
        <Link component={RouterLink} to="/categorias">
          {t("paginasCategoria.verTodas")}
        </Link>
      </Box>
    );
  }

  const label = categoryLabel(entry.catalogId);
  const hero = standard ? CATEGORY_HEROES[key] : landing.data?.page?.hero;
  // Como con sesión: lo que cambió administración o, si no, lo de la app. Mientras llega, nada (no se ve uno y luego otro).
  const appMedia = standard ? (key === "familia" ? familyMedia(null) : CATEGORY_MEDIA[key]) : undefined;
  const media = landing.isPending ? undefined : (landing.data?.media ?? appMedia);
  const song = landing.isPending ? undefined : (landing.data?.songUrl ?? (standard ? categorySong(key, new Date()) : undefined));
  const phrase = landing.data?.phrases?.[i18n.language as Locale] ?? (standard ? t(`mediaCategoria.frases.${key}`, { defaultValue: "" }) : undefined);
  const possibilities = standard ? (t(`paginasPublicas.posibilidades.${key}`, { returnObjects: true }) as string[]) : [];

  return (
    <>
      <PageMeta title={label.name} description={label.description} path={`/categorias/${key}`} />
      <CategoryHeader personal={false} catalogId={entry.catalogId} title={label.name} description={label.description} hero={hero} song={song && <HeroSong key={key} categoryKey={key} appSong={song} />} />
      <LandingSection icon={ChecklistIcon} title={t("paginasPublicas.titulo")}>
        {possibilities.length > 0 && (
          <Box component="ul" sx={{ m: 0, pl: 3, display: "flex", flexDirection: "column", gap: 1 }}>
            {possibilities.map((item) => (
              <Typography component="li" variant="body1" key={item}>
                {item}
              </Typography>
            ))}
          </Box>
        )}
        <Typography variant="body1" color="text.secondary" className="mlm-pretty" sx={{ mt: possibilities.length > 0 ? 2 : 0 }}>
          {t("paginasPublicas.comunes")}
        </Typography>
      </LandingSection>
      {/* Mientras llega, su hueco, si la página tiene uno seguro: si apareciera después, empujaría lo de debajo. */}
      {landing.isPending && appMedia ? <MediaBannerPlaceholder /> : media && <MediaBanner key={media.url} media={media} text={phrase} />}
      <VideosSection categoryKey={key} kind="video" />
      {standard && <ExploreSection categoryKey={key} />}
      <VideosSection categoryKey={key} kind="podcast" />
      {standard && <ConnectedSection categoryKey={key} />}
      <LandingSection icon={PersonAddOutlinedIcon} title={t("paginasPublicas.ctaTitulo")} intro={t("paginasPublicas.ctaTexto")}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <Button component={RouterLink} to="/registro" variant="contained" color="secondary">
            {t("landing.crearCuenta")}
          </Button>
          <Button component={RouterLink} to="/login" variant="outlined" color="secondary">
            {t("landing.iniciarSesion")}
          </Button>
        </Stack>
      </LandingSection>
      <AllCategoriesButton />
      {standard && CATEGORY_HEROES[key].resemblesBrands && <BrandNotice />}
      <ScrollToTopButton side="right" />
    </>
  );
}
