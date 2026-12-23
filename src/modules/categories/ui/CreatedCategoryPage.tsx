import Box from "@mui/material/Box";
import { useTranslation } from "react-i18next";
import { ScrollToTopButton } from "@shared/ui/components/ScrollToTopButton";
import type { Locale } from "@shared/domain/locales";
import { useCategoryLabel } from "./categoryLabels";
import { AllCategoriesButton, CategoryHeader } from "./landing/CategoryHeader";
import { CommunitySection } from "./landing/CommunitySection";
import { EvolutionSection } from "./landing/EvolutionSection";
import { HelpSection } from "./landing/HelpSection";
import { HeroSong } from "./landing/HeroSong";
import { MediaBanner } from "./landing/MediaBanner";
import { VideosSection } from "./landing/VideosSection";
import { SECTION_SPACING } from "./landing/landingLayout";
import { type CatalogLabelDto, useCategories, useLandingContent } from "./queries";

/**
 * ADM-06: la página de una categoría creada desde administración. Lo común a todas: la cabecera, la nota,
 * las experiencias, la evolución, qué ayuda y la comunidad; y, si administración los puso, el bloque a todo
 * lo ancho, la canción, los vídeos y los podcasts. Sin ideas ni "Conectado con": ese contenido curado es solo de las estándar.
 */
export function CreatedCategoryPage({ entry }: { entry: CatalogLabelDto }) {
  const { i18n } = useTranslation();
  const { catalogId } = entry;
  const landing = useLandingContent(catalogId).data;
  const categories = useCategories();
  const { name, description } = useCategoryLabel().categoryLabel(catalogId);
  const ownCategory = (categories.data ?? []).find((category) => category.catalogId === catalogId);
  // Como en las estándar (RF-43): en las sensibles no se comparte, y hasta saberlo no se enseña el bloque.
  const allowsSharing = categories.data !== undefined && ownCategory?.isSensitiveData !== true && entry.aiExcluded !== true;

  return (
    <>
      <CategoryHeader catalogId={catalogId} title={name} description={description} hero={landing?.page?.hero} song={landing?.songUrl && <HeroSong key={catalogId} categoryKey={catalogId} appSong={landing.songUrl} />} />
      <EvolutionSection catalogId={catalogId} categoryName={name} />
      {landing?.media && <MediaBanner key={landing.media.url} media={landing.media} text={landing.phrases?.[i18n.language as Locale]} />}
      <VideosSection categoryKey={catalogId} kind="video" />
      <HelpSection category={ownCategory} />
      <VideosSection categoryKey={catalogId} kind="podcast" />
      {allowsSharing && (
        <Box sx={{ py: SECTION_SPACING }}>
          <CommunitySection categoryId={ownCategory?.id} />
        </Box>
      )}
      <AllCategoriesButton />
      <ScrollToTopButton side="right" />
    </>
  );
}
