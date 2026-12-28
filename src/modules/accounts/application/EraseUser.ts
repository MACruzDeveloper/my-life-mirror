import type { AssessmentRepository } from "#modules/assessments/domain/AssessmentRepository.js";
import type { CategoryRepository } from "#modules/categories/domain/CategoryRepository.js";
import type { PersonalizedIdeaRepository } from "#modules/recommendations/domain/PersonalizedIdea.js";
import type { EventRepository } from "#modules/agenda/domain/UserEvent.js";
import type { TripRepository } from "#modules/agenda/domain/Trip.js";
import type { DecisionRepository } from "#modules/decisions/domain/Decision.js";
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
import type { WorkProfileRepository } from "#modules/work/domain/WorkProfile.js";
import type { IdeaReactionRepository } from "#modules/recommendations/domain/IdeaReaction.js";
import type { ExperienceRepository } from "#modules/assessments/domain/Experience.js";
import type { RecommendationRepository } from "#modules/recommendations/domain/RecommendationRepository.js";
import type { ConsentRepository } from "#modules/consent/domain/ConsentRepository.js";
import type { AuthProvider } from "../domain/AuthProvider.js";
import type { ProfileRepository } from "../domain/ProfileRepository.js";

export interface EraseUserDependencies {
  authProvider: AuthProvider;
  profileRepository: ProfileRepository;
  categoryRepository: CategoryRepository;
  consentRepository: ConsentRepository;
  assessmentRepository: AssessmentRepository;
  recommendationRepository: RecommendationRepository;
  /** RF-40: las ideas personalizadas (en la base también caen en cascada; aquí se borran explícitamente, como el resto). */
  personalizedIdeaRepository: PersonalizedIdeaRepository;
  experienceRepository: ExperienceRepository;
  /** RF-19: lo que decidió sobre cada idea (guardada, hecha, descartada). */
  ideaReactionRepository: IdeaReactionRepository;
  /** RF-48: sus eventos del calendario. */
  eventRepository: EventRepository;
  /** RF-49: sus viajes. */
  tripRepository: TripRepository;
  /** RF-49: sus hitos. */
  milestoneRepository: MilestoneRepository;
  /** RF-49: sus favoritos (pueden nombrar a otras personas). */
  favoriteRepository: FavoriteRepository;
  /** RF-49 (Finanzas): su tabla de Tu dinero. */
  financeRepository: FinanceRepository;
  /** RF-49 (Formación): sus retos de aprendizaje. */
  learningGoalRepository: LearningGoalRepository;
  /** RF-49 (Deporte): su punto de partida. */
  sportProfileRepository: SportProfileRepository;
  /** RF-49 (Aventura): sus "Quiero probarlo". */
  adventureWishRepository: AdventureWishRepository;
  /** RF-49 (Vida social): sus aficiones marcadas. */
  hobbyMarkRepository: HobbyMarkRepository;
  /** RF-49 (Pareja): su situación. */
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
}

/**
 * Borrado en profundidad de un usuario — lo comparten `DeleteAccount` (RF-05,
 * lo pide el propio usuario) y `AdminUserActions.deleteUser` (ADM-03). No
 * comprueba permisos ni contraseñas: eso es responsabilidad de quien lo llama.
 * Orden: datos primero, cuenta de acceso la última — si algo falla por el
 * camino se puede repetir (todos los pasos son repetibles) y nunca quedan
 * datos huérfanos sin una cuenta que pueda pedir su borrado.
 */
export function createEraseUser({ authProvider, profileRepository, categoryRepository, consentRepository, assessmentRepository, recommendationRepository, personalizedIdeaRepository, experienceRepository, ideaReactionRepository, eventRepository, tripRepository, milestoneRepository, favoriteRepository, financeRepository, learningGoalRepository, sportProfileRepository, adventureWishRepository, hobbyMarkRepository, relationshipProfileRepository, familyProfileRepository, importantDateRepository, volunteerProfileRepository, footprintRepository, healthHabitsRepository, sleepRitualRepository, habitCounterRepository, workProfileRepository, decisionRepository }: EraseUserDependencies) {
  return async function eraseUser(userId: string): Promise<void> {
    await personalizedIdeaRepository.deleteByUserId(userId);
    await ideaReactionRepository.deleteByUserId(userId);
    await eventRepository.deleteByUserId(userId);
    await tripRepository.deleteByUserId(userId);
    await milestoneRepository.deleteByUserId(userId);
    await favoriteRepository.deleteByUserId(userId);
    await financeRepository.deleteByUserId(userId);
    await learningGoalRepository.deleteByUserId(userId);
    await sportProfileRepository.deleteByUserId(userId);
    await adventureWishRepository.deleteByUserId(userId);
    await hobbyMarkRepository.deleteByUserId(userId);
    await relationshipProfileRepository.deleteByUserId(userId);
    await familyProfileRepository.deleteByUserId(userId);
    await importantDateRepository.deleteByUserId(userId);
    await volunteerProfileRepository.deleteByUserId(userId);
    await footprintRepository.deleteByUserId(userId);
    await healthHabitsRepository.deleteByUserId(userId);
    await sleepRitualRepository.deleteByUserId(userId);
    await habitCounterRepository.deleteByUserId(userId);
    await workProfileRepository.deleteByUserId(userId);
    await decisionRepository.deleteByUserId(userId);
    await experienceRepository.deleteByUserId(userId);
    await recommendationRepository.deleteByUserId(userId);
    await assessmentRepository.deleteByUserId(userId);
    await categoryRepository.deleteByUserId(userId);
    await consentRepository.deleteByUser(userId);
    await profileRepository.deleteByUserId(userId);
    await authProvider.deleteUser(userId);
  };
}
