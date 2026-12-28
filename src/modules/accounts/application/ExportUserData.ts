import { type Result, ok } from "#shared/domain/Result.js";
import type { Clock } from "#shared/domain/Clock.js";
import type { AssessmentRepository } from "#modules/assessments/domain/AssessmentRepository.js";
import type { CategoryRepository } from "#modules/categories/domain/CategoryRepository.js";
import type { EventRepository } from "#modules/agenda/domain/UserEvent.js";
import type { TripRepository } from "#modules/agenda/domain/Trip.js";
import type { MilestoneRepository } from "#modules/agenda/domain/Milestone.js";
import type { FavoriteRepository } from "#modules/agenda/domain/Favorite.js";
import type { FinanceRepository } from "#modules/finances/domain/FinanceEntry.js";
import type { LearningGoalRepository } from "#modules/learning/domain/LearningGoal.js";
import type { SportProfileRepository } from "#modules/sport/domain/SportProfile.js";
import type { AdventureWishRepository } from "#modules/adventure/domain/AdventureWish.js";
import type { HobbyMarkRepository } from "#modules/hobbies/domain/HobbyMark.js";
import type { RelationshipProfileRepository } from "#modules/relationship/domain/RelationshipProfile.js";
import type { FamilyProfileRepository } from "#modules/family/domain/FamilyProfile.js";
import type { ImportantDateRepository } from "#modules/family/domain/ImportantDate.js";
import type { VolunteerProfileRepository } from "#modules/volunteering/domain/VolunteerProfile.js";
import type { FootprintRepository } from "#modules/volunteering/domain/Footprint.js";
import type { HealthHabitsRepository } from "#modules/health/domain/HealthHabits.js";
import type { SleepRitualRepository } from "#modules/health/domain/SleepRitual.js";
import type { HabitCounterRepository } from "#modules/health/domain/HabitCounter.js";
import type { FuturePlan, WorkProfileRepository } from "#modules/work/domain/WorkProfile.js";
import type { DecisionRepository } from "#modules/decisions/domain/Decision.js";
import type { IdeaReactionRepository } from "#modules/recommendations/domain/IdeaReaction.js";
import type { PersonalizedIdeaRepository } from "#modules/recommendations/domain/PersonalizedIdea.js";
import type { ExperienceRepository } from "#modules/assessments/domain/Experience.js";
import type { RecommendationRepository } from "#modules/recommendations/domain/RecommendationRepository.js";
import type { ConsentRepository } from "#modules/consent/domain/ConsentRepository.js";
import type { ProfileRepository } from "../domain/ProfileRepository.js";

export interface UserDataExport {
  schemaVersion: 1;
  exportedAt: string;
  account: { id: string; email: string };
  profile: { name: string; birthDate?: string; gender?: string; timeZone?: string; occupation?: string; hobbies?: string[] } | null;
  categories: { name: string; description: string; type: string; status: string; isSensitiveData: boolean; experienceTags: string[]; difficultyTags: string[] }[];
  consents: { category: string; policyVersion: string; grantedAt: string }[];
  assessments: { category: string; score: number; note?: string; recordedAt: string }[];
  recommendations: { category: string; templateKey: string; status: string; createdAt: string }[];
  /** RF-40: si activó las ideas con IA y cuándo, y las ideas que se le personalizaron. */
  aiIdeas: { enabled: boolean; enabledAt?: string };
  /** RF-45: si tiene activadas las sugerencias a partir de sus experiencias, y desde cuándo. */
  aiSuggestions: { enabled: boolean; enabledAt?: string };
  personalizedIdeas: { category: string; locale: string; templateKey: string; text: string; model: string; createdAt: string }[];
  /** RF-19: lo que decidió sobre cada idea: guardada, hecha o descartada. */
  ideaReactions: { category: string; templateKey: string; reaction: string; reactedAt: string; plannedFor?: string }[];
  /** RF-48: sus eventos del calendario. */
  events: { title: string; day: string; categories: string[] }[];
  /** RF-49: sus viajes. */
  trips: { country: string; year: number; month?: number }[];
  /** RF-49: sus hitos, con la clave de la página de categoría (aventura, deporte). */
  milestones: { category: string; title: string; year: number; month?: number }[];
  /** RF-49: sus personas, sitios y planes favoritos. */
  favorites: { category: string; kind: string; name: string; everyDays?: number; lastMetOn?: string }[];
  /** RF-49 (Finanzas): las filas de Tu dinero, en céntimos y con los campos de su tipo. */
  sportProfile: { current: string; daysPerWeek: number; company: string; intensity: string } | null;
  /** RF-49 (Aventura): las experiencias marcadas con "Quiero probarlo" (claves del catálogo), en el orden en que se marcaron. */
  adventureWishes: string[];
  /** RF-49 (Vida social): las aficiones marcadas ("likes" o "wantsToTry"), en el orden en que se marcaron. */
  hobbyMarks: { hobbyKey: string; mark: string }[];
  /** RF-49 (Pareja): su situación y, con pareja, el año en que empezaron; `null` si no respondió. */
  relationship: { status: string; sinceYear?: number } | null;
  family: { children?: string; childAges: string[]; pets: string[] } | null;
  importantDates: { title: string; kind: string; month: number; day: number }[];
  volunteering: { causes: string[]; way?: string } | null;
  footprint: { doing: string[]; wanted: string[]; homeRating?: string; carLabel?: string } | null;
  /** RF-49 (Salud): sus hábitos y su ritual para dormir; `null` si no respondió. */
  health: { doing: string[]; changing: string[] } | null;
  sleepRitual: { steps: { time: string; label: string }[] } | null;
  /** RF-49 (Salud, fase 2): los contadores de «Días sin». */
  /** RF-49 (Trabajo): la situación, dónde se ve y el trabajo soñado; `null` si no respondió. */
  work: { status?: string; future: Record<string, FuturePlan>; dreamJob?: string } | null;
  /** RF-51: el diario de decisiones, de la más antigua a la más reciente; las respuestas, con sus claves. */
  decisions: { title: string; decidedOn: string; category?: string; influences: string[]; feeling?: string; alternatives?: string; reviewOn: string; outcome?: string; wouldRepeat?: string; reviewedAt?: string }[];
  habitCounters: { habitKey: string; startedOn: string; dailyCostCents?: number; slips: string[] }[];
  learningGoals: { kind: string; title: string; status: string; dueOn?: string; achievedOn?: string }[];
  finances: { kind: string; name: string; amountCents: number; period?: string; monthlyPaymentCents?: number; savedCents?: number; dueOn?: string }[];
  /** RF-44: el diario de experiencias, de la más antigua a la más reciente. */
  experiences: { category: string; text: string; createdAt: string; sharedAt?: string; reportedAt?: string }[];
}

interface Dependencies {
  profileRepository: ProfileRepository;
  categoryRepository: CategoryRepository;
  consentRepository: ConsentRepository;
  assessmentRepository: AssessmentRepository;
  recommendationRepository: RecommendationRepository;
  personalizedIdeaRepository: PersonalizedIdeaRepository;
  experienceRepository: ExperienceRepository;
  ideaReactionRepository: IdeaReactionRepository;
  eventRepository: EventRepository;
  tripRepository: TripRepository;
  milestoneRepository: MilestoneRepository;
  favoriteRepository: FavoriteRepository;
  financeRepository: FinanceRepository;
  learningGoalRepository: LearningGoalRepository;
  sportProfileRepository: SportProfileRepository;
  adventureWishRepository: AdventureWishRepository;
  hobbyMarkRepository: HobbyMarkRepository;
  relationshipProfileRepository: RelationshipProfileRepository;
  familyProfileRepository: FamilyProfileRepository;
  importantDateRepository: ImportantDateRepository;
  volunteerProfileRepository: VolunteerProfileRepository;
  footprintRepository: FootprintRepository;
  healthHabitsRepository: HealthHabitsRepository;
  sleepRitualRepository: SleepRitualRepository;
  habitCounterRepository: HabitCounterRepository;
  workProfileRepository: WorkProfileRepository;
  decisionRepository: DecisionRepository;
  clock: Clock;
}

/**
 * Caso de uso — RF-05 / RNF-12 (portabilidad). Reúne todo lo del usuario en un
 * documento estructurado y legible: las categorías y evaluaciones salen con su
 * nombre (un identificador interno no le dice nada al usuario) y no se incluye
 * ningún dato de otros usuarios. Orquesta los puertos de otros módulos, igual
 * que `ActivateCategory` con el consentimiento.
 * Ver docs/user-stories/RF-05-exportar-eliminar-datos.md.
 */
export function createExportUserData({ profileRepository, categoryRepository, consentRepository, assessmentRepository, recommendationRepository, ideaReactionRepository, eventRepository, tripRepository, milestoneRepository, favoriteRepository, financeRepository, learningGoalRepository, sportProfileRepository, adventureWishRepository, hobbyMarkRepository, relationshipProfileRepository, familyProfileRepository, importantDateRepository, volunteerProfileRepository, footprintRepository, healthHabitsRepository, sleepRitualRepository, habitCounterRepository, workProfileRepository, decisionRepository, personalizedIdeaRepository, experienceRepository, clock }: Dependencies) {
  return async function exportUserData(user: { id: string; email: string }): Promise<Result<UserDataExport, never>> {
    const [profile, categories, consents, assessments, recommendations, personalizedIdeas, experiences, ideaReactions, events, trips, milestones, favorites, finances, learningGoals, sportProfile, adventureWishes, hobbyMarks, relationship, family, importantDates, volunteering, footprint, health, sleepRitual, habitCounters, work, decisions] = await Promise.all([
      profileRepository.findByUserId(user.id),
      categoryRepository.findByUserId(user.id),
      consentRepository.findByUser(user.id),
      assessmentRepository.findByUserId(user.id),
      recommendationRepository.findByUserId(user.id),
      personalizedIdeaRepository.findByUserId(user.id),
      experienceRepository.findByUserId(user.id),
      ideaReactionRepository.findByUserId(user.id),
      eventRepository.findByUserId(user.id),
      tripRepository.findByUserId(user.id),
      milestoneRepository.findByUserId(user.id),
      favoriteRepository.findByUserId(user.id),
      financeRepository.findByUserId(user.id),
      learningGoalRepository.findByUserId(user.id),
      sportProfileRepository.findByUserId(user.id),
      adventureWishRepository.findByUserId(user.id),
      hobbyMarkRepository.findByUserId(user.id),
      relationshipProfileRepository.findByUserId(user.id),
      familyProfileRepository.findByUserId(user.id),
      importantDateRepository.findByUserId(user.id),
      volunteerProfileRepository.findByUserId(user.id),
      footprintRepository.findByUserId(user.id),
      healthHabitsRepository.findByUserId(user.id),
      sleepRitualRepository.findByUserId(user.id),
      habitCounterRepository.findByUserId(user.id),
      workProfileRepository.findByUserId(user.id),
      decisionRepository.findByUserId(user.id),
    ]);
    const names = new Map(categories.map((c) => [c.id, c.name]));

    return ok({
      schemaVersion: 1,
      exportedAt: clock.now().toISOString(),
      account: { id: user.id, email: user.email },
      profile: profile
        ? {
            name: profile.name,
            ...(profile.birthDate ? { birthDate: profile.birthDate } : {}),
            ...(profile.gender ? { gender: profile.gender } : {}),
            ...(profile.timeZone ? { timeZone: profile.timeZone } : {}),
            // RF-46: las claves de las listas cerradas.
            ...(profile.occupation ? { occupation: profile.occupation } : {}),
            ...(profile.hobbies && profile.hobbies.length > 0 ? { hobbies: [...profile.hobbies] } : {}),
          }
        : null,
      categories: categories.map((c) => ({ name: c.name, description: c.description, type: c.type, status: c.status, isSensitiveData: c.isSensitiveData, experienceTags: [...(c.experienceTags ?? [])], difficultyTags: [...(c.difficultyTags ?? [])] })),
      consents: consents.map((c) => ({ category: names.get(c.categoryId) ?? "", policyVersion: c.policyVersion, grantedAt: c.grantedAt.toISOString() })),
      recommendations: recommendations.map((r) => ({ category: names.get(r.categoryId) ?? "", templateKey: r.templateKey, status: r.status, createdAt: r.createdAt.toISOString() })),
      aiIdeas: { enabled: profile?.aiIdeasEnabled === true, ...(profile?.aiIdeasEnabledAt ? { enabledAt: profile.aiIdeasEnabledAt } : {}) },
      aiSuggestions: { enabled: profile?.aiSuggestionsEnabled === true, ...(profile?.aiSuggestionsEnabledAt ? { enabledAt: profile.aiSuggestionsEnabledAt } : {}) },
      personalizedIdeas: personalizedIdeas.map((idea) => {
        const categoryId = recommendations.find((r) => r.id === idea.recommendationId)?.categoryId;
        return { category: (categoryId && names.get(categoryId)) || "", locale: idea.locale, templateKey: idea.templateKey, text: idea.text, model: idea.model, createdAt: idea.createdAt.toISOString() };
      }),
      ideaReactions: [...ideaReactions]
        .sort((a, b) => a.reactedAt.getTime() - b.reactedAt.getTime())
        .map((reaction) => ({ category: names.get(reaction.categoryId) ?? "", templateKey: reaction.templateKey, reaction: reaction.reaction, reactedAt: reaction.reactedAt.toISOString(), ...(reaction.plannedFor ? { plannedFor: reaction.plannedFor } : {}) })),
      events: [...events]
        .sort((a, b) => a.day.localeCompare(b.day))
        .map((event) => ({ title: event.title, day: event.day, categories: event.categoryIds.flatMap((categoryId) => names.get(categoryId) ?? []) })),
      trips: [...trips].sort((a, b) => a.year - b.year || (a.month ?? 0) - (b.month ?? 0)).map(({ countryCode, year, month }) => ({ country: countryCode, year, ...(month !== undefined ? { month } : {}) })),
      milestones: [...milestones]
        .sort((a, b) => a.year - b.year || (a.month ?? 0) - (b.month ?? 0))
        .map(({ categoryKey, title, year, month }) => ({ category: categoryKey, title, year, ...(month !== undefined ? { month } : {}) })),
      decisions: [...decisions]
        .sort((a, b) => a.decidedOn.localeCompare(b.decidedOn) || a.createdAt.getTime() - b.createdAt.getTime())
        .map((decision) => ({
          title: decision.title,
          decidedOn: decision.decidedOn,
          ...(decision.categoryId && names.has(decision.categoryId) ? { category: names.get(decision.categoryId) } : {}),
          influences: [...decision.influences],
          ...(decision.feeling ? { feeling: decision.feeling } : {}),
          ...(decision.alternatives ? { alternatives: decision.alternatives } : {}),
          reviewOn: decision.reviewOn,
          ...(decision.outcome ? { outcome: decision.outcome } : {}),
          ...(decision.wouldRepeat ? { wouldRepeat: decision.wouldRepeat } : {}),
          ...(decision.reviewedAt ? { reviewedAt: decision.reviewedAt.toISOString() } : {}),
        })),
      favorites: [...favorites]
        .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
        .map(({ categoryKey, kind, name, everyDays, lastMetOn }) => ({ category: categoryKey, kind, name, ...(everyDays ? { everyDays } : {}), ...(lastMetOn ? { lastMetOn } : {}) })),
      finances: [...finances]
        .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
        .map(({ kind, name, amountCents, period, monthlyPaymentCents, savedCents, dueOn }) => ({
          kind,
          name,
          amountCents,
          ...(period !== undefined ? { period } : {}),
          ...(monthlyPaymentCents !== undefined ? { monthlyPaymentCents } : {}),
          ...(savedCents !== undefined ? { savedCents } : {}),
          ...(dueOn !== undefined ? { dueOn } : {}),
        })),
      sportProfile: sportProfile ? { current: sportProfile.current, daysPerWeek: sportProfile.daysPerWeek, company: sportProfile.company, intensity: sportProfile.intensity } : null,
      adventureWishes: [...adventureWishes].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()).map((wish) => wish.activityKey),
      hobbyMarks: [...hobbyMarks].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()).map(({ hobbyKey, mark }) => ({ hobbyKey, mark })),
      relationship: relationship ? { status: relationship.status, ...(relationship.sinceYear !== undefined ? { sinceYear: relationship.sinceYear } : {}) } : null,
      importantDates: importantDates.map(({ title, kind, month, day }) => ({ title, kind, month, day })),
      volunteering: volunteering ? { causes: [...volunteering.causes], ...(volunteering.way ? { way: volunteering.way } : {}) } : null,
      footprint: footprint ? { doing: [...footprint.doing], wanted: [...footprint.wanted], ...(footprint.homeRating ? { homeRating: footprint.homeRating } : {}), ...(footprint.carLabel ? { carLabel: footprint.carLabel } : {}) } : null,
      health: health ? { doing: [...health.doing], changing: [...health.changing] } : null,
      sleepRitual: sleepRitual ? { steps: sleepRitual.steps.map(({ time, label }) => ({ time, label })) } : null,
      work: work ? { ...(work.status ? { status: work.status } : {}), future: { ...work.future }, ...(work.dreamJob ? { dreamJob: work.dreamJob } : {}) } : null,
      habitCounters: habitCounters.map(({ habitKey, startedOn, dailyCostCents, slips }) => ({ habitKey, startedOn, ...(dailyCostCents !== undefined ? { dailyCostCents } : {}), slips: [...slips] })),
      family: family ? { ...(family.children ? { children: family.children } : {}), childAges: [...family.childAges], pets: [...family.pets] } : null,
      learningGoals: [...learningGoals]
        .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
        .map(({ kind, title, status, dueOn, achievedOn }) => ({ kind, title, status, ...(dueOn !== undefined ? { dueOn } : {}), ...(achievedOn !== undefined ? { achievedOn } : {}) })),
      experiences: [...experiences]
        .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
        .map((experience) => ({
          category: names.get(experience.categoryId) ?? "",
          text: experience.text,
          createdAt: experience.createdAt.toISOString(),
          // RF-43: compartida de forma anónima, y si se retiró tras un reporte.
          ...(experience.sharedAt && { sharedAt: experience.sharedAt.toISOString() }),
          ...(experience.reportedAt && { reportedAt: experience.reportedAt.toISOString() }),
        })),
      assessments: [...assessments]
        .sort((a, b) => a.recordedAt.getTime() - b.recordedAt.getTime())
        .map((a) => ({ category: names.get(a.categoryId) ?? "", score: a.score, ...(a.note ? { note: a.note } : {}), recordedAt: a.recordedAt.toISOString() })),
    });
  };
}
