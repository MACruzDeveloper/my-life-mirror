import { useId, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { alpha } from "@mui/material/styles";
import { PALE_TINT, PALETTE } from "@shared/ui/theme";
import { useTranslation } from "react-i18next";
import { Link as RouterLink, useParams } from "react-router";
import { useExperiences, useLatestScores } from "@modules/assessments/ui/queries";
import { TripsSection } from "@modules/agenda/ui/trips/TripsSection";
import { MilestonesSection } from "@modules/agenda/ui/milestones/MilestonesSection";
import { isMilestoneCategory } from "@modules/agenda/domain/Milestone";
import { ProtectedLayout } from "@shared/ui/components/ProtectedLayout";
import { useCategoryLabel } from "./categoryLabels";
import { hasCategoryPage } from "./categoryPages";
import { CATEGORY_HEROES } from "./categoryHeroes";
import { ActivateFirst } from "@modules/agenda/ui/favorites/ActivateFirst";
import { HobbiesSection } from "@modules/hobbies/ui/HobbiesSection";
import { SituationSection } from "@modules/relationship/ui/SituationSection";
import { RelationshipBlocks } from "@modules/relationship/ui/RelationshipBlocks";
import { useRelationshipChoice } from "@modules/relationship/ui/relationshipQueries";
import type { RelationshipStatus } from "@modules/relationship/domain/RelationshipProfile";
import type { IdeaAudience } from "@modules/recommendations/domain/plannedIdeas";
import { CalmMoments } from "@modules/agenda/ui/favorites/CalmMoments";
import { ExploreSection } from "./landing/ExploreSection";
import { MoneySection } from "@modules/finances/ui/MoneySection";
import { CalculatorSection } from "@modules/finances/ui/CalculatorSection";
import { LearningGoalsSection } from "@modules/learning/ui/LearningGoalsSection";
import { useFamilyChoice } from "@modules/family/ui/familyQueries";
import { FamilySection } from "@modules/family/ui/FamilySection";
import { FamilyPetsSection, FamilySeasonsSection, FamilyShapesSection } from "@modules/family/ui/FamilyBlocks";
import { FamilyPlansSection } from "@modules/family/ui/FamilyPlansSection";
import { ImportantDatesSection } from "@modules/family/ui/ImportantDatesSection";
import type { ChildrenAnswer } from "@modules/family/domain/FamilyProfile";
import { useVolunteerChoice } from "@modules/volunteering/ui/volunteeringQueries";
import { VolunteerSection } from "@modules/volunteering/ui/VolunteerSection";
import { HelpIdeasSection } from "@modules/volunteering/ui/HelpIdeasSection";
import { BeforeYouHelpSection, ChoosingCharitySection, DonateSection, WhereToLookSection } from "@modules/volunteering/ui/VolunteeringBlocks";
import { useFootprint } from "@modules/volunteering/ui/footprintQueries";
import { AffectsYouSection, FootprintSection, HomeAndCarSection } from "@modules/volunteering/ui/FootprintSections";
import { AiForYouSection } from "@modules/technology/ui/AiForYouSection";
import { NeverShareSection, ThisAppAiSection } from "@modules/technology/ui/AiSafetySections";
import { AiHelpLink } from "@modules/technology/ui/AiHelpLink";
import { RoboticsSection, ScreensSection, SmartHomeSection } from "@modules/technology/ui/TechnologyBlocks";
import { useHabitCounters, useHealthHabits, useSleepRitual } from "@modules/health/ui/healthQueries";
import { DaysWithoutSection } from "@modules/health/ui/DaysWithoutSection";
import { BreatheSection, ForEveryoneSection, NatureSection, TherapiesSection } from "@modules/health/ui/WellbeingSections";
import { ConnectedSection } from "@modules/categories/ui/landing/ConnectedSection";
import { BasicsSection, HabitsSection, WhoCanHelpSection } from "@modules/health/ui/HealthSections";
import { SleepRitualSection } from "@modules/health/ui/SleepRitualSection";
import { useWorkProfile } from "@modules/work/ui/workQueries";
import { WorkBlocks, WorkSituationSection } from "@modules/work/ui/WorkSections";
import { InstrumentsSection } from "@modules/learning/ui/InstrumentsSection";
import { SuggestionsSection } from "@modules/learning/ui/SuggestionsSection";
import { SportFinderSection } from "@modules/sport/ui/SportFinderSection";
import { ActivitiesSection } from "@modules/adventure/ui/ActivitiesSection";
import { MeditateNow } from "./landing/MeditateNow";
import SpaOutlinedIcon from "@mui/icons-material/SpaOutlined";
import PeopleOutlinedIcon from "@mui/icons-material/PeopleOutlined";
import { ContactsSection } from "@modules/agenda/ui/favorites/ContactsSection";
import { PlacesAndPlans } from "@modules/agenda/ui/favorites/PlacesAndPlans";
import { ScrollToTopButton } from "@shared/ui/components/ScrollToTopButton";
import { CATEGORY_MEDIA, type CategoryMedia, categorySong, familyMedia } from "./categoryMedia";
import { LandingSection } from "./landing/LandingSection";
import { MediaBanner } from "./landing/MediaBanner";
import { COMPLETE_PAGES } from "./completePages";
import { EvolutionSection } from "./landing/EvolutionSection";
import { HeroSong } from "./landing/HeroSong";
import { HelpSection } from "./landing/HelpSection";
import { PlansSection } from "./landing/PlansSection";
import { VideosSection } from "./landing/VideosSection";
import { SECTION_SPACING } from "./landing/landingLayout";
import { CommunitySection } from "./landing/CommunitySection";
import { useCategories, useCategoryLabelsQuery, useLandingContent } from "./queries";
import type { Locale } from "@shared/domain/locales";
import { PageLoader } from "@shared/ui/components/PageLoader";

/**
 * La ruta de una página de categoría. Sin migas de pan: la página es una
 * landing con su imagen de cabecera pegada a la cabecera de la app, y las
 * migas encima de la imagen no quedaban bien (decisión del autor, 16 oct.).
 * Se vuelve con "Categorías" de la cabecera, que aquí va transparente encima
 * de la imagen (`overlayHeader`), y la imagen empieza en el borde superior.
 */
export function CategoryPageRoute() {
  return (
    <ProtectedLayout overlayHeader>
      <CategoryPage />
    </ProtectedLayout>
  );
}

/** La altura de la imagen de cabecera (pedida por el autor: 740 px en escritorio). */
const HERO_HEIGHT = { xs: 560, md: 740 };
/** El alto del bloque del título, que deja abajo el sitio de las tarjetas (montadas sobre la imagen). */
const TITLE_HEIGHT = { xs: 432, md: 516 };

/** Velo sobre la imagen: el azul noche de la paleta, más denso donde va el texto (arriba) que donde lo tapan las tarjetas (abajo). */
const HERO_VEIL = `linear-gradient(180deg, ${alpha(PALETTE.midnight, 0.6)} 0%, ${alpha(PALETTE.midnight, 0.6)} 60%, ${alpha(PALETTE.midnight, 0.3)} 100%)`;

/** Las dos tarjetas de arriba (nota y experiencias), en un gris suave de la paleta en lugar de blanco (decisión del autor). */
const SECTION_SX = { p: 2, borderRadius: 0, border: 1, borderColor: "divider", bgcolor: PALE_TINT };
/** Las experiencias que se ven sin desplegar: la tarjeta va encima de la imagen y no debe crecer sin control. */
const EXPERIENCES_SHOWN = 2;

/**
 * RF-49: la página de una categoría, con lo que la persona ha vivido en ella.
 * Lo común a todas: la descripción, la última nota (con enlace a la
 * entrevista) y las experiencias del diario. Lo propio de cada una va debajo:
 * en Aventura, los viajes y los retos superados; en Deporte, las carreras y
 * marcas (los hitos); en Vida social, los contactos; en Espiritualidad, meditar, los
 * momentos de calma y "Para explorar"; en Finanzas, Tu dinero, la calculadora y las inversiones. Nada de esta página cambia una puntuación.
 */
/** Las ideas de Pareja según la situación: sin decirla (o sin responder), todas. */
function audienceOf(status: RelationshipStatus | undefined): IdeaAudience | undefined {
  return status === "single" || status === "partnered" ? status : undefined;
}

/** Las ideas de Familia según los hijos: sin decirlo (o sin responder), todas. */
function familyAudienceOf(children: ChildrenAnswer | undefined): IdeaAudience | undefined {
  return children === "yes" ? "withKids" : children === "no" ? "adults" : undefined;
}

export function CategoryPage() {
  const { t, i18n } = useTranslation();
  const { key } = useParams();
  const landing = useLandingContent(key ?? "", { enabled: hasCategoryPage(key) });
  const labels = useCategoryLabelsQuery();
  const categories = useCategories();
  const { categoryLabel } = useCategoryLabel();
  // Pareja: la situación decide qué ideas y qué bloques se ven.
  const relationship = useRelationshipChoice(key === "pareja");
  const family = useFamilyChoice(key === "familia");
  const volunteering = useVolunteerChoice(key === "voluntariado");
  const footprint = useFootprint(key === "voluntariado");
  // Salud: lo guardado (solo hay algo si la activó, con consentimiento).
  const healthHabits = useHealthHabits(key === "salud");
  const sleepRitual = useSleepRitual(key === "salud");
  const habitCounters = useHabitCounters(key === "salud");
  // Trabajo: la situación ordena los bloques (no es sensible: se guarda sin activar la categoría).
  const work = useWorkProfile(key === "trabajo");

  if (labels.isPending) {
    return (
      <PageLoader />
    );
  }

  const entry = (Array.isArray(labels.data) ? labels.data : []).find((candidate) => candidate.key === key);
  if (!entry || !hasCategoryPage(key)) {
    return (
      <Box sx={{ maxWidth: 1100, mx: "auto", mt: 3, px: 2 }}>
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
  const hero = CATEGORY_HEROES[key];
  // Lo que cambió administración (ADM-05) o, si no cambió nada o no se pudo saber, lo de la app. Mientras llega, nada: no se ve uno y luego otro.
  // En Familia, la imagen depende de "Tu familia" (y cambia en cuanto se responde).
  const appMedia = key === "familia" ? (family.isPending ? undefined : familyMedia(family.choice)) : CATEGORY_MEDIA[key];
  const media: CategoryMedia | undefined = landing.isPending ? undefined : (landing.data?.media ?? appMedia);
  const song = landing.isPending ? undefined : (landing.data?.songUrl ?? categorySong(key, new Date()));
  const phrase = landing.data?.phrases?.[i18n.language as Locale] ?? t(`mediaCategoria.frases.${key}`, { defaultValue: "" });
  // La copia de la categoría de esta persona (activa o no): con ella se piden las experiencias compartidas.
  const ownCategory = (categories.data ?? []).find((category) => category.catalogId === entry.catalogId);
  const ownCategoryId = ownCategory?.id;
  // En una sensible sin activar no se guarda nada (RF-04); el servidor lo comprueba también.
  const canSave = ownCategory !== undefined && (ownCategory.isSensitiveData !== true || ownCategory.status === "active");
  // En las sensibles y en las excluidas de la IA (Pareja) no se comparten experiencias (RF-43).
  // Hasta tener las categorías de la persona no se sabe si esta es sensible: mientras, sin el bloque.
  const allowsSharing = categories.data !== undefined && ownCategory?.isSensitiveData !== true && entry.aiExcluded !== true;
  return (
    <>
    {/*
      La cabecera: la imagen de la categoría a todo lo ancho, detrás del título, con un velo oscuro de la
      paleta para que el texto blanco se lea. Las tarjetas van dentro, montadas sobre la parte baja de la
      imagen: el bloque mide lo que la imagen o, si las tarjetas son más largas, lo que ellas. Así el
      bloque siguiente nunca empieza encima de la imagen.
    */}
    <Box data-testid="category-hero" sx={{ position: "relative", overflow: "hidden", boxSizing: "border-box", minHeight: HERO_HEIGHT, pb: SECTION_SPACING }}>
      <Box sx={{ position: "absolute", top: 0, left: 0, right: 0, height: HERO_HEIGHT }}>
        <picture>
          <source media="(min-width: 600px)" srcSet={hero.desktop} />
          <Box component="img" src={hero.mobile} alt="" sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        </picture>
        <Box aria-hidden sx={{ position: "absolute", inset: 0, background: HERO_VEIL }} />
        {/*
          Como en la portada: la imagen está generada con IA, y se dice. Abajo a la derecha de la imagen; en
          móvil las tarjetas la tapan por abajo, así que va arriba.
        */}
        <Typography variant="caption" sx={{ position: "absolute", top: { xs: 68, md: "auto" }, bottom: { md: 8 }, right: 16, color: "common.white", opacity: 0.75 }}>
          {t("landing.imagenIA")}
          {hero.resemblesBrands && " *"}
        </Typography>
      </Box>
      {/* El título ocupa un alto fijo, abajo del todo, justo encima de las tarjetas: empiezan siempre a la misma altura. */}
      <Box sx={{ position: "relative", boxSizing: "border-box", height: TITLE_HEIGHT, maxWidth: 1100, mx: "auto", px: 2, pb: { xs: 3, md: 4 }, display: "flex", flexDirection: "column", justifyContent: "flex-end", color: "common.white" }}>
        <Typography variant="h4" component="h1" sx={{ fontSize: { xs: "2.75rem", md: "4rem" }, lineHeight: 1, mb: 1 }}>
          {label.name}
        </Typography>
        {/*
          La descripción y, en la misma línea a la derecha, volver a Categorías: su borde derecho coincide con
          el de las tarjetas de abajo (mismo ancho máximo y margen). Las migas se quitaron porque no se leían
          sobre la imagen: este va sobre una pastilla oscura translúcida, que se lee con cualquier foto.
        */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2 }}>
          <Typography variant="body1" sx={{ maxWidth: 640, fontSize: { md: "1.125rem" } }}>
            {label.description}
          </Typography>
          <Button
            component={RouterLink}
            to="/categorias"
            size="small"
            startIcon={<ArrowBackIcon fontSize="small" />}
            sx={{ flexShrink: 0, color: "common.white", bgcolor: alpha(PALETTE.richBlack, 0.55), borderRadius: 999, px: 1.5, "&:hover": { bgcolor: alpha(PALETTE.richBlack, 0.75) } }}
          >
            {t("paginasCategoria.volverACategorias")}
          </Button>
        </Box>
      </Box>
      {/* La canción, en el centro de la imagen: entre la cabecera de la app y el título, que nunca toca. */}
      {song && (
        <Box sx={{ position: "absolute", top: { xs: 208, md: 290 }, left: 0, right: 0, px: 2, transform: "translateY(-50%)", display: "flex", justifyContent: "center" }}>
          <HeroSong key={key} categoryKey={key} appSong={song} />
        </Box>
      )}
      <Box sx={{ position: "relative", maxWidth: 1100, mx: "auto", px: 2, display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 2fr" }, gap: 2 }}>
        <LatestScore catalogId={entry.catalogId} categoryName={label.name} />
        <DiaryEntries catalogId={entry.catalogId} />
      </Box>
    </Box>
    {/* Cada bloque, con el mismo espacio arriba y abajo. Lo propio de cada categoría primero: en Aventura, los viajes (el mapa, a todo lo ancho). */}
    {key === "aventura" && (
      <Box sx={{ py: SECTION_SPACING }}>
        <TripsSection />
      </Box>
    )}
    {/* En Aventura, después del mapa, las experiencias para probar (y debajo, los retos superados: "Lo he hecho" los apunta ahí). */}
    {key === "aventura" && <ActivitiesSection />}
    {/* En Finanzas, lo más importante de la página va lo primero: Tu dinero. */}
    {key === "economia" && <MoneySection />}
    {/* En Pareja, lo primero, tu situación: decide qué se ve debajo. */}
    {key === "pareja" && <SituationSection choice={relationship.choice} canSave={canSave} onChoose={(next) => relationship.choose(next, canSave)} />}
    {/* En Familia, igual: hijos y mascotas ordenan los planes de debajo. */}
    {key === "familia" && <FamilySection choice={family.choice} onChoose={family.choose} />}
    {key === "familia" && <ImportantDatesSection />}
    {/* En Voluntariado, igual: las causas y la forma de ayudar ordenan lo de debajo. */}
    {key === "voluntariado" && <VolunteerSection choice={volunteering.choice} onChoose={volunteering.choose} />}
    {/* En Salud, lo primero, tus hábitos: lo que quieres cambiar trae cómo empezar y quién ayuda. */}
    {key === "salud" && <HabitsSection habits={healthHabits.habits} canSave={canSave} onChoose={(next) => healthHabits.choose(next, canSave)} />}
    {/* Y justo debajo, «Días sin»: lo que quiere dejar, contado. */}
    {key === "salud" && <DaysWithoutSection counters={habitCounters.counters} changing={healthHabits.habits.changing} canSave={canSave} actions={habitCounters} />}
    {/* En Trabajo, lo primero, tu situación: decide qué variante de cada bloque se ve y en qué orden. */}
    {key === "trabajo" && <WorkSituationSection choice={work.choice} onChoose={work.save} />}
    {/* En Formación, igual: lo primero, los retos de aprendizaje. */}
    {key === "formacion" && <LearningGoalsSection />}
    {/* En Deporte, encontrar el deporte va antes que los hitos. */}
    {key === "deporte" && <SportFinderSection />}
    {/* En Tecnología, lo primero, la IA (decisión del autor, 20 dic.): la guía por áreas, lo que nunca le das y cómo la usa la app. */}
    {key === "tecnologia" && (
      <>
        <AiForYouSection />
        <NeverShareSection />
        <ThisAppAiSection />
      </>
    )}
    {/* Los hitos: en Aventura, después de los viajes; en Deporte, lo propio de la página. Las demás no tienen. */}
    {isMilestoneCategory(key) && (
      <Box sx={{ py: SECTION_SPACING }}>
        <MilestonesSection categoryKey={key} />
      </Box>
    )}
    {/* La página completa (Fase 2): los bloques comunes y, en medio, lo propio de la categoría. */}
    {COMPLETE_PAGES.includes(key) && (
      <>
        <EvolutionSection catalogId={entry.catalogId} categoryName={label.name} />
        <PlansSection categoryKey={key} category={ownCategory} categoryName={label.name} audience={key === "pareja" ? audienceOf(relationship.choice?.status) : key === "familia" ? familyAudienceOf(family.choice?.children) : undefined} />
      </>
    )}
    {/* Con `key`: si cambia el archivo, el vídeo empieza de nuevo. */}
    {media && <MediaBanner key={media.url} media={media} text={phrase} />}
    {key === "pareja" && <RelationshipBlocks status={relationship.choice?.status} sinceYear={relationship.choice?.sinceYear} />}
    {key === "familia" && (
      <>
        <FamilyPlansSection childrenAnswer={family.choice?.children} />
        {/* Con mascotas en casa, su bloque sube; sin ellas, al final (sirve también para quien piensa en adoptar). */}
        {(family.choice?.pets.length ?? 0) > 0 && <FamilyPetsSection />}
        <FamilyShapesSection />
        <FamilySeasonsSection />
        {(family.choice?.pets.length ?? 0) === 0 && <FamilyPetsSection />}
      </>
    )}
    {key === "voluntariado" && (
      <>
        {/* Quien prefiere ayudar con dinero ve primero cómo elegir una ONG y cómo donar. */}
        {volunteering.choice?.way === "money" && <ChoosingCharitySection />}
        {volunteering.choice?.way === "money" && <DonateSection />}
        <HelpIdeasSection causes={volunteering.choice?.causes ?? []} />
        <WhereToLookSection />
        <BeforeYouHelpSection />
        {volunteering.choice?.way !== "money" && <ChoosingCharitySection />}
        {volunteering.choice?.way !== "money" && <DonateSection />}
        {/* Fase 2: la sostenibilidad, centrada en lo que hace cada persona (decisión del autor, 19 dic.). */}
        <FootprintSection footprint={footprint.footprint} onSave={footprint.save} />
        <HomeAndCarSection footprint={footprint.footprint} onSave={footprint.save} />
        <AffectsYouSection />
      </>
    )}
    {/* Tecnología, fase 2: lo práctico del día a día, después de la IA y de los bloques comunes. */}
    {key === "tecnologia" && (
      <>
        <ScreensSection />
        <SmartHomeSection />
        <RoboticsSection />
      </>
    )}
    {key === "trabajo" && !work.isPending && <WorkBlocks choice={work.choice} onChoose={work.save} />}
    {key === "salud" && (
      <>
        <SleepRitualSection saved={sleepRitual.steps} canSave={canSave} onSave={sleepRitual.save} />
        <BreatheSection />
        <BasicsSection />
        {/* Fase 2: la naturaleza, otras terapias con evidencia y la salud de cada cual (decisión del autor, 20 dic.). */}
        <NatureSection />
        <TherapiesSection />
        <ForEveryoneSection />
        <WhoCanHelpSection />
      </>
    )}
    {key === "vidaSocial" && (
      <LandingSection icon={PeopleOutlinedIcon} title={t("contactos.titulo")} intro={t("contactos.intro")}>
        <ContactsSection categoryId={ownCategoryId} />
      </LandingSection>
    )}
    {/* El ocio, dentro de Vida social (decisión del 18 dic.): las aficiones, después de la gente. */}
    {key === "vidaSocial" && <HobbiesSection />}
    {key === "espiritualidad" && (
      <>
        <LandingSection icon={SpaOutlinedIcon} title={t("momentosCalma.titulo")} intro={t("momentosCalma.intro")}>
          {canSave ? <CalmMoments categoryKey={key} /> : ownCategory && <ActivateFirst />}
        </LandingSection>
      </>
    )}
    {key === "economia" && <CalculatorSection />}
    {key === "formacion" && <SuggestionsSection />}
    {/* Tocar un instrumento: en Formación, no en el ocio de Vida social (decisión del 18 dic.). */}
    {key === "formacion" && <InstrumentsSection />}
    {/* Inspiración: vídeos y podcasts curados por el autor y lo que comparten otras personas (RF-43). */}
    {/* Con su propio espacio: sin vídeos o sin podcasts, no ocupan sitio. */}
    {/* En las demás, una línea que lleva a su pestaña de "La IA, para ti". */}
    {key !== "tecnologia" && <AiHelpLink categoryKey={key} />}
    <VideosSection categoryKey={key} kind="video" />
    {COMPLETE_PAGES.includes(key) && <HelpSection category={ownCategory}>{canSave ? <PlacesAndPlans categoryKey={key} /> : ownCategory && <ActivateFirst />}</HelpSection>}
    {key === "espiritualidad" && <MeditateNow categoryKey={key} canSave={canSave} />}
    <ExploreSection categoryKey={key} />
    <VideosSection categoryKey={key} kind="podcast" />
    {/* En todas: las páginas relacionadas (Salud con Deporte, Aventura y Espiritualidad…). */}
    <ConnectedSection categoryKey={key} />
    {allowsSharing && (
      <Box sx={{ py: SECTION_SPACING }}>
        <CommunitySection categoryId={ownCategoryId} />
      </Box>
    )}
    {/* Al acabar de leer, el camino de vuelta. */}
    <Box sx={{ maxWidth: 1100, mx: "auto", px: 2, pb: SECTION_SPACING, display: "flex", justifyContent: "center" }}>
      <Button component={RouterLink} to="/categorias" variant="outlined" color="secondary" startIcon={<ArrowBackIcon />}>
        {t("paginasCategoria.verTodas")}
      </Button>
    </Box>
    {hero.resemblesBrands && (
      // Al pie: la imagen (generada con IA) tiene elementos que recuerdan a marcas reales, sin relación con la app.
      <Box component="aside" aria-labelledby="aviso-marcas" sx={{ maxWidth: 1100, mx: "auto", px: 2, pb: 2 }}>
        <Typography id="aviso-marcas" variant="caption" component="h2" sx={{ fontWeight: 700, display: "block" }}>
          * {t("paginasCategoria.avisoMarcasTitulo")}
        </Typography>
        <Typography variant="caption" color="text.secondary" component="p">
          {t("paginasCategoria.avisoMarcas")}
        </Typography>
      </Box>
    )}
    <ScrollToTopButton side="right" />
    </>
  );
}

function LatestScore({ catalogId, categoryName }: { catalogId: string; categoryName: string }) {
  const { t, i18n } = useTranslation();
  const latest = (useLatestScores().data ?? []).find((score) => score.catalogId === catalogId && score.score !== undefined);
  return (
    <Box component="section" aria-label={t("paginasCategoria.tuNota")} sx={SECTION_SX}>
      {/* El título y, a su derecha, la nota en grande. */}
      <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 2 }}>
        <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 700 }}>
          {t("paginasCategoria.tuNota")}
        </Typography>
        {latest && (
          <Typography variant="h3" component="p" sx={{ fontWeight: 700, lineHeight: 1, color: "secondary.main" }}>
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
      <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 600 }}>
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
