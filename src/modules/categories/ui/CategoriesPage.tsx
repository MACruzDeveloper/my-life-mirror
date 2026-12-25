import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Typography from "@mui/material/Typography";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { prefetchTrips } from "@modules/agenda/ui/tripQueries";
import { preloadTripsMap } from "@modules/agenda/ui/trips/preloadTripsMap";
import { Link as RouterLink } from "react-router";
import { resolveCategoryLabel } from "./categoryLabels";
import { categoryIcon } from "./categoryIcons";
import { CATEGORY_HEROES } from "./categoryHeroes";
import { hasCategoryPage } from "./categoryPages";
import { useCategoryLabelsQuery } from "./queries";
import { PageLoader } from "@shared/ui/components/PageLoader";
import { LAYOUT } from "@shared/ui/layout";
import { PageMeta } from "@shared/ui/components/PageMeta";

/**
 * RF-49: todas las categorías del catálogo en tarjetas. Cada una lleva a su
 * página, con lo que la persona ha vivido en ella; las creadas desde el panel, solo
 * si administración la ha publicado (ADM-06): si no, desactivadas ("Próximamente"). Mobile-first: una
 * columna en móvil, dos desde `sm` y tres desde `md`.
 */
export function CategoriesPage({ personal = true }: { /** Sin sesión (UX-15): otra introducción, y sin descargar los viajes. */ personal?: boolean }) {
  const { t, i18n } = useTranslation();
  const labels = useCategoryLabelsQuery();
  const queryClient = useQueryClient();
  // Mientras se elige, se descargan el mapa y los viajes de Aventura: al entrar ya están (sin espera ni salto).
  useEffect(() => {
    // La página de una categoría se descarga ya: al entrar, no se espera a su código.
    void (personal ? import("./CategoryPage") : import("./PublicCategoryPage")).catch(() => {});
    if (!personal) return;
    void prefetchTrips(queryClient);
    void preloadTripsMap().catch(() => {});
  }, [queryClient, personal]);

  if (labels.isPending) {
    return (
      <PageLoader />
    );
  }

  // Las retiradas no se ofrecen (sus textos siguen llegando para nombrarlas en el historial).
  const entries = (Array.isArray(labels.data) ? labels.data : []).filter((entry) => !entry.retired).map((entry) => ({ catalogId: entry.catalogId, icon: entry.page?.icon, ...resolveCategoryLabel(new Map([[entry.catalogId, entry]]), entry.catalogId, i18n.language) }));

  return (
    <Box sx={{ maxWidth: LAYOUT.page, mx: "auto", mt: 3, px: 2 }}>
      <PageMeta title={t("paginasCategoria.titulo")} description={t("seo.categorias")} path="/categorias" />
      <Typography variant="h1" gutterBottom>
        {t("paginasCategoria.titulo")}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {t(personal ? "paginasCategoria.intro" : "paginasPublicas.categoriasIntro")}
      </Typography>
      {labels.isError && (
        <Typography variant="body2" color="error" role="alert">
          {t("categorias.errorCarga")}
        </Typography>
      )}
      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)" }, gap: 2 }}>
        {entries.map((entry) => {
          const Icon = categoryIcon(entry.key, entry.icon);
          const content = (
            <CardContent sx={{ display: "flex", flexDirection: "column", gap: 1, height: "100%" }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
                  {/* Del mismo color que la flecha; decorativo, el nombre va al lado. */}
                  <Icon color="secondary" aria-hidden />
                  <Typography variant="h3" component="h2">
                    {entry.name}
                  </Typography>
                </Box>
                {entry.pageKey ? <ArrowForwardIcon color="secondary" aria-hidden /> : <Chip size="small" label={t("paginasCategoria.proximamente")} />}
              </Box>
              <Typography variant="body2" color="text.secondary">
                {entry.description}
              </Typography>
            </CardContent>
          );
          return (
            <Box component="li" key={entry.catalogId}>
              {entry.pageKey ? (
                <Card variant="outlined" className="mlm-card-link" sx={{ height: "100%", borderColor: "primary.main" }}>
                  <CardActionArea component={RouterLink} to={`/categorias/${entry.pageKey}`} onPointerEnter={() => preloadHero(entry.pageKey)} onFocus={() => preloadHero(entry.pageKey)} sx={{ height: "100%" }}>
                    {content}
                  </CardActionArea>
                </Card>
              ) : (
                <Card variant="outlined" aria-disabled="true" sx={{ height: "100%", opacity: 0.6 }}>
                  {content}
                </Card>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

/**
 * La imagen de cabecera de una categoría, en el tamaño de esta pantalla, en cuanto se apunta a
 * su tarjeta (ratón, foco o dedo: `pointerenter` llega también al tocar, antes del clic). Solo
 * la de esa: las doce juntas son 2 MB en escritorio, demasiado para quien solo mira la lista.
 */
function preloadHero(pageKey: string | undefined) {
  if (!hasCategoryPage(pageKey)) return;
  const hero = CATEGORY_HEROES[pageKey];
  const image = new Image();
  image.src = window.matchMedia?.("(min-width: 600px)").matches ? hero.desktop : hero.mobile;
}
