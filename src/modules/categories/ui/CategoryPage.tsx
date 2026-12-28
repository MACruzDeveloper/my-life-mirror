import Box from "@mui/material/Box";
import { useQueryClient } from "@tanstack/react-query";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { Link as RouterLink, useParams } from "react-router";
import { TripsSection } from "@modules/agenda/ui/trips/TripsSection";
import { MilestonesSection } from "@modules/agenda/ui/milestones/MilestonesSection";
import { isMilestoneCategory } from "@modules/agenda/domain/Milestone";
import { useCategoryLabel } from "./categoryLabels";
import { categoryPageKey, hasCategoryPage } from "./categoryPages";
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
import { CreatedCategoryPage } from "./CreatedCategoryPage";
import { AllCategoriesButton, CategoryHeader } from "./landing/CategoryHeader";
import { BrandNotice } from "./landing/BrandNotice";
import { LandingSection } from "./landing/LandingSection";
import { MediaBanner, MediaBannerPlaceholder } from "./landing/MediaBanner";
import { COMPLETE_PAGES } from "./completePages";
import { EvolutionSection } from "./landing/EvolutionSection";
import { HeroSong } from "./landing/HeroSong";
import { HelpSection } from "./landing/HelpSection";
import { PlansSection } from "./landing/PlansSection";
import { VideosSection } from "./landing/VideosSection";
import { SECTION_SPACING } from "./landing/landingLayout";
import { CommunitySection } from "./landing/CommunitySection";
import { type CategoryDto, ensureCategories, useCategories, useCategoryLabelsQuery, useLandingContent } from "./queries";
import type { Locale } from "@shared/domain/locales";
import { HeroPlaceholder } from "./landing/HeroPlaceholder";
import { LAYOUT } from "@shared/ui/layout";
import { PageMeta } from "@shared/ui/components/PageMeta";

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
  const queryClient = useQueryClient();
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

  if (labels.isPending) return <HeroPlaceholder />;

  const entries = Array.isArray(labels.data) ? labels.data : [];
  // Creada desde administración (ADM-06): su dirección es su id del catálogo.
  const created = entries.find((candidate) => !candidate.key && candidate.catalogId === key && categoryPageKey(candidate));
  if (created) return <CreatedCategoryPage entry={created} />;

  const entry = entries.find((candidate) => candidate.key === key);
  if (!entry || !hasCategoryPage(key)) {
    return (
      <Box sx={{ maxWidth: LAYOUT.page, mx: "auto", mt: 3, px: 2 }}>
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
  // Mientras llega, su hueco, si la página tiene uno seguro (el de la app): si apareciera después, empujaría lo de debajo.
  const mediaPending = landing.isPending || (key === "familia" && family.isPending);
  const reserveMedia = mediaPending && (key === "familia" || CATEGORY_MEDIA[key] !== undefined);
  const song = landing.isPending ? undefined : (landing.data?.songUrl ?? categorySong(key, new Date()));
  const phrase = landing.data?.phrases?.[i18n.language as Locale] ?? t(`mediaCategoria.frases.${key}`, { defaultValue: "" });
  // La copia de la categoría de esta persona (activa o no): con ella se piden las experiencias compartidas.
  const ownCategoryIn = (list: readonly CategoryDto[]) => list.find((category) => category.catalogId === entry.catalogId);
  const ownCategory = ownCategoryIn(categories.data ?? []);
  const ownCategoryId = ownCategory?.id;
  // En una sensible sin activar no se guarda nada (RF-04); el servidor lo comprueba también.
  const canSaveIn = (own: CategoryDto | undefined) => own !== undefined && (own.isSensitiveData !== true || own.status === "active");
  const canSave = canSaveIn(ownCategory);
  // Si se elige algo nada más entrar, antes de que lleguen las categorías, se espera a ellas: si no, una
  // sensible ya activa se daría por desactivada y la elección no se guardaría.
  const confirmCanSave = async () => (categories.data ? canSave : canSaveIn(ownCategoryIn(await ensureCategories(queryClient).catch(() => []))));
  // En las sensibles y en las excluidas de la IA (Pareja) no se comparten experiencias (RF-43).
  // Hasta tener las categorías de la persona no se sabe si esta es sensible: mientras, sin el bloque.
  const allowsSharing = categories.data !== undefined && ownCategory?.isSensitiveData !== true && entry.aiExcluded !== true;
  return (
    <>
    <PageMeta title={label.name} description={label.description} path={`/categorias/${key}`} />
    <CategoryHeader catalogId={entry.catalogId} title={label.name} description={label.description} hero={hero} song={song && <HeroSong key={key} categoryKey={key} appSong={song} />} />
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
    {key === "pareja" && <SituationSection choice={relationship.choice} canSave={canSave} onChoose={(next) => relationship.choose(next, confirmCanSave())} />}
    {/* En Familia, igual: hijos y mascotas ordenan los planes de debajo. */}
    {key === "familia" && <FamilySection choice={family.choice} onChoose={family.choose} />}
    {key === "familia" && <ImportantDatesSection />}
    {/* En Voluntariado, igual: las causas y la forma de ayudar ordenan lo de debajo. */}
    {key === "voluntariado" && <VolunteerSection choice={volunteering.choice} onChoose={volunteering.choose} />}
    {/* En Salud, lo primero, tus hábitos: lo que quieres cambiar trae cómo empezar y quién ayuda. */}
    {key === "salud" && <HabitsSection habits={healthHabits.habits} canSave={canSave} onChoose={(next) => healthHabits.choose(next, confirmCanSave())} />}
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
    {reserveMedia ? <MediaBannerPlaceholder /> : media && <MediaBanner key={media.url} media={media} text={phrase} />}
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
    <AllCategoriesButton />
    {hero.resemblesBrands && <BrandNotice />}
    <ScrollToTopButton side="right" />
    </>
  );
}
