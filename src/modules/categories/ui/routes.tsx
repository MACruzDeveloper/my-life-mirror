import { lazy } from "react";
import { useTranslation } from "react-i18next";
import { PageLoader } from "@shared/ui/components/PageLoader";
import { ProtectedLayout } from "@shared/ui/components/ProtectedLayout";
import { useOptionalSession } from "@shared/ui/context/SessionContext";
import { HeroPlaceholder } from "./landing/HeroPlaceholder";

/*
 * Las rutas de Categorías, fuera de los archivos de sus pantallas: en la primera carga, la cabecera
 * y el hueco de la imagen se pintan al instante, y solo el contenido espera a descargarse.
 */
const CategoriesPage = lazy(() => import("./CategoriesPage").then((module) => ({ default: module.CategoriesPage })));
const CategoryPage = lazy(() => import("./CategoryPage").then((module) => ({ default: module.CategoryPage })));
const PublicCategoryPage = lazy(() => import("./PublicCategoryPage").then((module) => ({ default: module.PublicCategoryPage })));

/** UX-15: `/categorias`, con o sin sesión; sin ella, las migas vuelven a la portada. */
export function CategoriesRoute() {
  const { t } = useTranslation();
  const session = useOptionalSession();
  const signedIn = session?.authenticated === true;
  return (
    <ProtectedLayout breadcrumbs={[{ label: t("breadcrumbs.inicio"), path: signedIn ? "/inicio" : "/" }, { label: t("breadcrumbs.categorias") }]}>
      {session?.loading ? <PageLoader /> : <CategoriesPage personal={signedIn} />}
    </ProtectedLayout>
  );
}

/**
 * La ruta de una página de categoría. Sin migas de pan: la página es una landing con su
 * imagen de cabecera pegada a la cabecera de la app, que va transparente encima
 * (`overlayHeader`), y la imagen empieza en el borde superior (decisión del autor, 16 oct.).
 * UX-15: la misma dirección para todos; sin sesión, lo común de la categoría.
 */
export function CategoryPageRoute() {
  const session = useOptionalSession();
  return (
    <ProtectedLayout overlayHeader>
      {/* Sin espera propia (ver ProtectedLayout): al llegar, la página anterior se queda hasta que esta está lista. */}
      {session?.loading ? <HeroPlaceholder /> : session?.authenticated ? <CategoryPage /> : <PublicCategoryPage />}
    </ProtectedLayout>
  );
}
