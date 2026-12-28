import { describe, expect, it } from "vitest";
import { createDeleteAccount } from "@modules/accounts/application/DeleteAccount";
import { createExportUserData } from "@modules/accounts/application/ExportUserData";
import { createUpdateProfile } from "@modules/accounts/application/UpdateProfile";
import { InMemoryAuthProvider } from "@modules/accounts/infrastructure/InMemoryAuthProvider";
import { InMemoryProfileRepository } from "@modules/accounts/infrastructure/InMemoryProfileRepository";
import { createRecordAssessments } from "@modules/assessments/application/RecordAssessments";
import { InMemoryAssessmentRepository } from "@modules/assessments/infrastructure/InMemoryAssessmentRepository";
import { InMemoryExperienceRepository } from "@modules/assessments/infrastructure/InMemoryExperienceRepository";
import { createListCategories } from "@modules/categories/application/ListCategories";
import { InMemoryCategoryCatalogRepository } from "@modules/categories/infrastructure/InMemoryCategoryCatalogRepository";
import { InMemoryCategoryRepository } from "@modules/categories/infrastructure/InMemoryCategoryRepository";
import { InMemoryDecisionRepository } from "@modules/decisions/infrastructure/InMemoryDecisionRepository";
import { createGrantConsent } from "@modules/consent/application/GrantConsent";
import { InMemoryConsentRepository } from "@modules/consent/infrastructure/InMemoryConsentRepository";
import { InMemoryEventRepository } from "@modules/agenda/infrastructure/InMemoryEventRepository";
import { InMemoryTripRepository } from "@modules/agenda/infrastructure/InMemoryTripRepository";
import { InMemoryMilestoneRepository } from "@modules/agenda/infrastructure/InMemoryMilestoneRepository";
import { InMemoryFavoriteRepository } from "@modules/agenda/infrastructure/InMemoryFavoriteRepository";
import { InMemoryFinanceRepository } from "@modules/finances/infrastructure/InMemoryFinanceRepository";
import { InMemoryLearningGoalRepository } from "@modules/learning/infrastructure/InMemoryLearningGoalRepository";
import { InMemorySportProfileRepository } from "@modules/sport/infrastructure/InMemorySportProfileRepository";
import { InMemoryAdventureWishRepository } from "@modules/adventure/infrastructure/InMemoryAdventureWishRepository";
import { InMemoryHobbyMarkRepository } from "@modules/hobbies/infrastructure/InMemoryHobbyMarkRepository";
import { InMemoryRelationshipProfileRepository } from "@modules/relationship/infrastructure/InMemoryRelationshipProfileRepository";
import { InMemoryFamilyProfileRepository } from "@modules/family/infrastructure/InMemoryFamilyProfileRepository";
import { InMemoryImportantDateRepository } from "@modules/family/infrastructure/InMemoryImportantDateRepository";
import { InMemoryVolunteerProfileRepository } from "@modules/volunteering/infrastructure/InMemoryVolunteerProfileRepository";
import { InMemoryFootprintRepository } from "@modules/volunteering/infrastructure/InMemoryFootprintRepository";
import { InMemoryHealthHabitsRepository } from "@modules/health/infrastructure/InMemoryHealthHabitsRepository";
import { InMemorySleepRitualRepository } from "@modules/health/infrastructure/InMemorySleepRitualRepository";
import { InMemoryHabitCounterRepository } from "@modules/health/infrastructure/InMemoryHabitCounterRepository";
import { InMemoryWorkProfileRepository } from "@modules/work/infrastructure/InMemoryWorkProfileRepository";
import { InMemoryIdeaReactionRepository } from "@modules/recommendations/infrastructure/InMemoryIdeaReactionRepository";
import { InMemoryPersonalizedIdeaRepository } from "@modules/recommendations/infrastructure/InMemoryPersonalizedIdeaRepository";
import { InMemoryRecommendationRepository } from "@modules/recommendations/infrastructure/InMemoryRecommendationRepository";
import { AuthenticationError, ConflictError, ValidationError } from "@shared/domain/DomainError";
import type { Clock } from "@shared/domain/Clock";

const clock: Clock = { now: () => new Date("2026-09-20T10:00:00Z") };

async function setup() {
  const authProvider = new InMemoryAuthProvider();
  const profileRepository = new InMemoryProfileRepository();
  const categoryRepository = new InMemoryCategoryRepository();
  const consentRepository = new InMemoryConsentRepository();
  const assessmentRepository = new InMemoryAssessmentRepository();
  const recommendationRepository = new InMemoryRecommendationRepository();
  const personalizedIdeaRepository = new InMemoryPersonalizedIdeaRepository();
  const experienceRepository = new InMemoryExperienceRepository();
  const ideaReactionRepository = new InMemoryIdeaReactionRepository();
  const eventRepository = new InMemoryEventRepository();
  const tripRepository = new InMemoryTripRepository();
  const milestoneRepository = new InMemoryMilestoneRepository();
  const favoriteRepository = new InMemoryFavoriteRepository();
  const financeRepository = new InMemoryFinanceRepository();
  const learningGoalRepository = new InMemoryLearningGoalRepository();
  const sportProfileRepository = new InMemorySportProfileRepository();
  const adventureWishRepository = new InMemoryAdventureWishRepository();
  const hobbyMarkRepository = new InMemoryHobbyMarkRepository();
  const relationshipProfileRepository = new InMemoryRelationshipProfileRepository();
  const familyProfileRepository = new InMemoryFamilyProfileRepository();
  const importantDateRepository = new InMemoryImportantDateRepository();
  const volunteerProfileRepository = new InMemoryVolunteerProfileRepository();
  const footprintRepository = new InMemoryFootprintRepository();
  const healthHabitsRepository = new InMemoryHealthHabitsRepository();
  const sleepRitualRepository = new InMemorySleepRitualRepository();
  const habitCounterRepository = new InMemoryHabitCounterRepository();
  const workProfileRepository = new InMemoryWorkProfileRepository();
  const decisionRepository = new InMemoryDecisionRepository();
  const ports = { authProvider, profileRepository, categoryRepository, consentRepository: consentRepository, assessmentRepository, recommendationRepository, personalizedIdeaRepository, experienceRepository, ideaReactionRepository, eventRepository, tripRepository, milestoneRepository, favoriteRepository, financeRepository, learningGoalRepository, sportProfileRepository, adventureWishRepository, hobbyMarkRepository, relationshipProfileRepository, familyProfileRepository, importantDateRepository, volunteerProfileRepository, footprintRepository, healthHabitsRepository, sleepRitualRepository, habitCounterRepository, workProfileRepository, decisionRepository };

  const ana = await authProvider.register("ana@ejemplo.com", "Bici-Azul-Lluvia-47");
  const luis = await authProvider.register("luis@ejemplo.com", "abcdefgh");
  const updateProfile = createUpdateProfile(profileRepository);
  await updateProfile({ userId: ana.id, name: "Ana", birthDate: "1996-05-20", timeZone: "Europe/Madrid" });
  await updateProfile({ userId: luis.id, name: "Luis" });

  const listCategories = createListCategories(categoryRepository, new InMemoryCategoryCatalogRepository());
  const recordAssessments = createRecordAssessments(assessmentRepository, categoryRepository, clock);
  const categoriesAna = (await listCategories(ana.id)).ok ? await categoryRepository.findByUserId(ana.id) : [];
  const categoriesLuis = (await listCategories(luis.id)).ok ? await categoryRepository.findByUserId(luis.id) : [];
  const financesAna = categoriesAna.find((c) => c.name === "Finanzas")!;
  const healthAna = categoriesAna.find((c) => c.name === "Salud")!;
  await categoryRepository.save({ ...financesAna, status: "active", experienceTags: ["economia.presupuesto"], difficultyTags: ["mirarMisCuentas"] });
  await categoryRepository.save({ ...healthAna, status: "active" });
  await categoryRepository.save({ ...categoriesLuis[0], status: "active" });
  await recordAssessments({ userId: ana.id, entries: [{ categoryId: financesAna.id, score: 6, note: "mes justo" }, { categoryId: healthAna.id, score: 8 }] });
  await recordAssessments({ userId: luis.id, entries: [{ categoryId: categoriesLuis[0].id, score: 3 }] });
  await recommendationRepository.saveMany([
    { id: "r-ana", userId: ana.id, categoryId: financesAna.id, templateKey: "economia.1", threshold: 5, status: "pending", createdAt: clock.now() },
    { id: "r-luis", userId: luis.id, categoryId: categoriesLuis[0].id, templateKey: "general.1", threshold: 5, status: "pending", createdAt: clock.now() },
  ]);
  await personalizedIdeaRepository.save({ recommendationId: "r-ana", userId: ana.id, locale: "es", templateKey: "economia.3", text: "Una idea personalizada de prueba para Ana, con suficiente longitud.", experienceTags: [], model: "fake", createdAt: clock.now() });
  await ideaReactionRepository.save({ userId: ana.id, categoryId: financesAna.id, templateKey: "economia.2", reaction: "saved", reactedAt: new Date("2026-10-12T10:00:00Z"), plannedFor: "2026-10-20" });
  await eventRepository.save({ id: "ev-ana", userId: ana.id, title: "Boda de Marta", day: "2026-10-24", categoryIds: [financesAna.id, "categoria-borrada"], createdAt: new Date("2026-10-13T10:00:00Z") });
  await tripRepository.save({ id: "t-ana", userId: ana.id, countryCode: "PT", year: 2015, month: 6, createdAt: new Date("2026-10-14T10:00:00Z") });
  await tripRepository.save({ id: "t-luis", userId: luis.id, countryCode: "FR", year: 2020, createdAt: new Date("2026-10-14T10:00:00Z") });
  await milestoneRepository.save({ id: "m-ana", userId: ana.id, categoryKey: "deporte", title: "Primer 10K", year: 2019, month: 4, createdAt: new Date("2026-10-16T10:00:00Z") });
  await favoriteRepository.save({ id: "f-ana", userId: ana.id, kind: "person", categoryKey: "vidaSocial", name: "Marta", everyDays: 30, lastMetOn: "2026-10-01", createdAt: new Date("2026-10-16T10:00:00Z") });
  await favoriteRepository.save({ id: "f-ana-2", userId: ana.id, kind: "place", categoryKey: "espiritualidad", name: "El café", createdAt: new Date("2026-10-15T10:00:00Z") });
  await financeRepository.save({ id: "fi-ana", userId: ana.id, kind: "debt", name: "Hipoteca", amountCents: 9_000_000, monthlyPaymentCents: 50_000, createdAt: new Date("2026-12-15T10:00:00Z") });
  await financeRepository.save({ id: "fi-ana-2", userId: ana.id, kind: "goal", name: "Viaje", amountCents: 300_000, savedCents: 50_000, dueOn: "2027-08-01", createdAt: new Date("2026-12-14T10:00:00Z") });
  await learningGoalRepository.save({ id: "lg-ana", userId: ana.id, kind: "license", title: "Carné de moto", status: "achieved", achievedOn: "2026-12-10", createdAt: new Date("2026-12-16T10:00:00Z") });
  await learningGoalRepository.save({ id: "lg-ana-2", userId: ana.id, kind: "language", title: "Advanced de inglés", status: "inProgress", dueOn: "2027-03-15", createdAt: new Date("2026-12-01T10:00:00Z") });
  await sportProfileRepository.save({ userId: ana.id, current: "none", daysPerWeek: 2, company: "any", intensity: "gentle", updatedAt: new Date("2026-12-16T10:00:00Z") });
  await sportProfileRepository.save({ userId: luis.id, current: "routine", daysPerWeek: 3, company: "group", intensity: "intense", updatedAt: new Date("2026-12-16T10:00:00Z") });
  await adventureWishRepository.add({ userId: ana.id, activityKey: "rafting", createdAt: new Date("2026-12-17T10:00:00Z") });
  await adventureWishRepository.add({ userId: ana.id, activityKey: "hotAirBalloon", createdAt: new Date("2026-12-17T11:00:00Z") });
  await adventureWishRepository.add({ userId: luis.id, activityKey: "skydiving", createdAt: new Date("2026-12-17T10:00:00Z") });
  await hobbyMarkRepository.save({ userId: ana.id, hobbyKey: "choir", mark: "wantsToTry", createdAt: new Date("2026-12-18T11:00:00Z") });
  await hobbyMarkRepository.save({ userId: ana.id, hobbyKey: "reading", mark: "likes", createdAt: new Date("2026-12-18T10:00:00Z") });
  await hobbyMarkRepository.save({ userId: luis.id, hobbyKey: "choir", mark: "wantsToTry", createdAt: new Date("2026-12-18T10:00:00Z") });
  await relationshipProfileRepository.save({ userId: ana.id, status: "partnered", sinceYear: 2010, updatedAt: new Date("2026-12-18T10:00:00Z") });
  await relationshipProfileRepository.save({ userId: luis.id, status: "single", updatedAt: new Date("2026-12-18T10:00:00Z") });
  await familyProfileRepository.save({ userId: ana.id, children: "yes", childAges: ["child"], pets: ["dog"], updatedAt: new Date("2026-12-18T10:00:00Z") });
  await familyProfileRepository.save({ userId: luis.id, childAges: [], pets: ["cat"], updatedAt: new Date("2026-12-18T10:00:00Z") });
  await importantDateRepository.save({ id: "d1", userId: ana.id, title: "Abuela", kind: "birthday", month: 3, day: 12, createdAt: new Date("2026-12-18T10:00:00Z") });
  await volunteerProfileRepository.save({ userId: ana.id, causes: ["animals", "nature"], way: "time", updatedAt: new Date("2026-12-19T10:00:00Z") });
  await footprintRepository.save({ userId: ana.id, doing: ["publicTransport"], wanted: ["solarPanels"], homeRating: "G", carLabel: "b", updatedAt: new Date("2026-12-19T10:00:00Z") });
  await footprintRepository.save({ userId: luis.id, doing: [], wanted: [], updatedAt: new Date("2026-12-19T10:00:00Z") });
  await healthHabitsRepository.save({ userId: ana.id, doing: ["walk"], changing: ["tobacco"], updatedAt: new Date("2026-12-20T10:00:00Z") });
  await healthHabitsRepository.save({ userId: luis.id, doing: [], changing: [], updatedAt: new Date("2026-12-20T10:00:00Z") });
  await sleepRitualRepository.save({ userId: ana.id, steps: [{ time: "23:00", label: "Leer" }], updatedAt: new Date("2026-12-20T10:00:00Z") });
  await sleepRitualRepository.save({ userId: luis.id, steps: [], updatedAt: new Date("2026-12-20T10:00:00Z") });
  await habitCounterRepository.save({ userId: ana.id, habitKey: "tobacco", startedOn: "2026-12-01", dailyCostCents: 500, slips: ["2026-12-10"], updatedAt: new Date("2026-12-20T10:00:00Z") });
  await habitCounterRepository.save({ userId: luis.id, habitKey: "alcohol", startedOn: "2026-12-01", slips: [], updatedAt: new Date("2026-12-20T10:00:00Z") });
  await workProfileRepository.save({ userId: ana.id, status: "employed", future: { five: { direction: "grow", note: "Llevar un equipo" } }, dreamJob: "diplomat", updatedAt: new Date("2026-12-20T10:00:00Z") });
  await workProfileRepository.save({ userId: luis.id, future: {}, updatedAt: new Date("2026-12-20T10:00:00Z") });
  await decisionRepository.save({ id: "dc-ana", userId: ana.id, title: "Cambiar de trabajo", decidedOn: "2026-11-01", categoryId: financesAna.id, influences: ["partner", "coin"], feeling: "afraid", alternatives: "yes", reviewOn: "2026-12-01", outcome: "good", wouldRepeat: "yes", reviewedAt: new Date("2026-12-02T10:00:00Z"), createdAt: new Date("2026-11-01T10:00:00Z") });
  await decisionRepository.save({ id: "dc-ana-2", userId: ana.id, title: "Ir al concierto", decidedOn: "2026-10-01", influences: [], reviewOn: "2026-10-02", createdAt: new Date("2026-10-01T10:00:00Z") });
  await decisionRepository.save({ id: "dc-luis", userId: luis.id, title: "Mudarme", decidedOn: "2026-11-01", influences: [], reviewOn: "2027-01-01", createdAt: new Date("2026-11-01T10:00:00Z") });
  await volunteerProfileRepository.save({ userId: luis.id, causes: ["elderly"], updatedAt: new Date("2026-12-19T10:00:00Z") });
  await importantDateRepository.save({ id: "d2", userId: luis.id, title: "Toby", kind: "pet", month: 6, day: 1, createdAt: new Date("2026-12-18T10:00:00Z") });
  await learningGoalRepository.save({ id: "lg-luis", userId: luis.id, kind: "book", title: "Sapiens", status: "pending", createdAt: new Date("2026-12-16T10:00:00Z") });
  await financeRepository.save({ id: "fi-luis", userId: luis.id, kind: "income", name: "Salario", amountCents: 200_000, period: "monthly", createdAt: new Date("2026-12-15T10:00:00Z") });
  await favoriteRepository.save({ id: "f-luis", userId: luis.id, kind: "plan", categoryKey: "vidaSocial", name: "Cine", createdAt: new Date("2026-10-16T10:00:00Z") });
  await milestoneRepository.save({ id: "m-luis", userId: luis.id, categoryKey: "aventura", title: "Kilimanjaro", year: 2020, createdAt: new Date("2026-10-16T10:00:00Z") });
  await eventRepository.save({ id: "ev-luis", userId: luis.id, title: "Cena", day: "2026-10-25", categoryIds: [], createdAt: new Date("2026-10-13T10:00:00Z") });
  await ideaReactionRepository.save({ userId: luis.id, categoryId: categoriesLuis[0].id, templateKey: "general.1", reaction: "discarded", reactedAt: new Date("2026-10-12T10:00:00Z") });
  await experienceRepository.save({ id: "e-ana", userId: ana.id, categoryId: financesAna.id, text: "Este mes he ahorrado un poco", createdAt: new Date("2026-09-21T10:00:00.000Z") });
  await profileRepository.save({ ...(await profileRepository.findByUserId(ana.id))!, aiIdeasEnabled: true, aiIdeasEnabledAt: "2026-09-20T10:00:00.000Z", aiSuggestionsEnabled: true, aiSuggestionsEnabledAt: "2026-10-05T10:00:00.000Z" });
  await createGrantConsent(consentRepository, clock)({ userId: ana.id, categoryId: healthAna.id, policyVersion: "2026-09" });

  return {
    ...ports,
    ana,
    luis,
    exportUserData: createExportUserData({ ...ports, clock: clock }),
    deleteAccount: createDeleteAccount(ports),
  };
}

describe("ExportUserData (RF-05 / RNF-12)", () => {
  it("incluye cuenta, perfil, categorías, consentimientos y evaluaciones con nombres, y la fecha y versión del formato", async () => {
    const { exportUserData, ana } = await setup();

    const result = await exportUserData({ id: ana.id, email: ana.email });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const data = result.value;
    expect(data.schemaVersion).toBe(1);
    expect(data.exportedAt).toBe("2026-09-20T10:00:00.000Z");
    expect(data.account).toEqual({ id: ana.id, email: "ana@ejemplo.com" });
    expect(data.profile).toEqual({ name: "Ana", birthDate: "1996-05-20", timeZone: "Europe/Madrid" });
    expect(data.categories.find((c) => c.name === "Finanzas")).toMatchObject({ status: "active", isSensitiveData: false, experienceTags: ["economia.presupuesto"], difficultyTags: ["mirarMisCuentas"] });
    expect(data.assessments).toEqual(
      expect.arrayContaining([
        { category: "Finanzas", score: 6, note: "mes justo", recordedAt: "2026-09-20T10:00:00.000Z" },
        { category: "Salud", score: 8, recordedAt: "2026-09-20T10:00:00.000Z" },
      ]),
    );
    expect(data.recommendations).toEqual([{ category: "Finanzas", templateKey: "economia.1", status: "pending", createdAt: "2026-09-20T10:00:00.000Z" }]);
    expect(data.consents).toEqual([{ category: "Salud", policyVersion: "2026-09", grantedAt: "2026-09-20T10:00:00.000Z" }]);
    // RF-40: la elección y las ideas personalizadas también son datos suyos.
    expect(data.aiIdeas).toEqual({ enabled: true, enabledAt: "2026-09-20T10:00:00.000Z" });
    expect(data.aiSuggestions).toEqual({ enabled: true, enabledAt: "2026-10-05T10:00:00.000Z" });
    expect(data.experiences).toEqual([{ category: "Finanzas", text: "Este mes he ahorrado un poco", createdAt: "2026-09-21T10:00:00.000Z" }]);
    expect(data.personalizedIdeas).toEqual([{ category: "Finanzas", locale: "es", templateKey: "economia.3", text: "Una idea personalizada de prueba para Ana, con suficiente longitud.", model: "fake", createdAt: "2026-09-20T10:00:00.000Z" }]);
    // RF-19: lo que decidió sobre cada idea.
    expect(data.ideaReactions).toEqual([{ category: "Finanzas", templateKey: "economia.2", reaction: "saved", reactedAt: "2026-10-12T10:00:00.000Z", plannedFor: "2026-10-20" }]);
    // RF-48: sus eventos, con el nombre de sus categorías (las que sigan existiendo); no los de otra persona.
    // RF-49: sus viajes.
    expect(data.trips).toEqual([{ country: "PT", year: 2015, month: 6 }]);
    expect(data.favorites).toEqual([{ category: "espiritualidad", kind: "place", name: "El café" }, { category: "vidaSocial", kind: "person", name: "Marta", everyDays: 30, lastMetOn: "2026-10-01" }]);
    // RF-49 (Finanzas): sus filas de Tu dinero, con los campos de su tipo.
    expect(data.sportProfile).toEqual({ current: "none", daysPerWeek: 2, company: "any", intensity: "gentle" });
    expect(data.adventureWishes).toEqual(["rafting", "hotAirBalloon"]);
    expect(data.relationship).toEqual({ status: "partnered", sinceYear: 2010 });
    expect(data.family).toEqual({ children: "yes", childAges: ["child"], pets: ["dog"] });
    expect(data.importantDates).toEqual([{ title: "Abuela", kind: "birthday", month: 3, day: 12 }]);
    expect(data.volunteering).toEqual({ causes: ["animals", "nature"], way: "time" });
    expect(data.footprint).toEqual({ doing: ["publicTransport"], wanted: ["solarPanels"], homeRating: "G", carLabel: "b" });
    expect(data.health).toEqual({ doing: ["walk"], changing: ["tobacco"] });
    expect(data.sleepRitual).toEqual({ steps: [{ time: "23:00", label: "Leer" }] });
    expect(data.work).toEqual({ status: "employed", future: { five: { direction: "grow", note: "Llevar un equipo" } }, dreamJob: "diplomat" });
    expect(data.habitCounters).toEqual([{ habitKey: "tobacco", startedOn: "2026-12-01", dailyCostCents: 500, slips: ["2026-12-10"] }]);
    expect(data.hobbyMarks).toEqual([{ hobbyKey: "reading", mark: "likes" }, { hobbyKey: "choir", mark: "wantsToTry" }]);
    expect(data.learningGoals).toEqual([
      { kind: "language", title: "Advanced de inglés", status: "inProgress", dueOn: "2027-03-15" },
      { kind: "license", title: "Carné de moto", status: "achieved", achievedOn: "2026-12-10" },
    ]);
    expect(data.finances).toEqual([{ kind: "goal", name: "Viaje", amountCents: 300_000, savedCents: 50_000, dueOn: "2027-08-01" }, { kind: "debt", name: "Hipoteca", amountCents: 9_000_000, monthlyPaymentCents: 50_000 }]);
    expect(data.milestones).toEqual([{ category: "deporte", title: "Primer 10K", year: 2019, month: 4 }]);
    expect(data.decisions).toEqual([{ title: "Ir al concierto", decidedOn: "2026-10-01", influences: [], reviewOn: "2026-10-02" }, { title: "Cambiar de trabajo", decidedOn: "2026-11-01", category: "Finanzas", influences: ["partner", "coin"], feeling: "afraid", alternatives: "yes", reviewOn: "2026-12-01", outcome: "good", wouldRepeat: "yes", reviewedAt: "2026-12-02T10:00:00.000Z" }]);
    expect(data.events).toEqual([{ title: "Boda de Marta", day: "2026-10-24", categories: ["Finanzas"] }]);
  });

  it("RF-43: dice qué experiencias están compartidas y cuáles se retiraron tras un reporte", async () => {
    const { exportUserData, experienceRepository, ana } = await setup();
    const [experience] = await experienceRepository.findByUserId(ana.id);
    await experienceRepository.save({ ...experience, sharedAt: new Date("2026-10-05T10:00:00.000Z"), sharedLocale: "es", sharedCategoryKey: "economia", reportedAt: new Date("2026-10-06T10:00:00.000Z") });

    const result = await exportUserData({ id: ana.id, email: ana.email });

    expect(result.ok && result.value.experiences).toEqual([
      { category: "Finanzas", text: "Este mes he ahorrado un poco", createdAt: "2026-09-21T10:00:00.000Z", sharedAt: "2026-10-05T10:00:00.000Z", reportedAt: "2026-10-06T10:00:00.000Z" },
    ]);
  });

  it("ordena por fecha viajes, hitos, eventos, ideas guardadas y experiencias (un viaje sin mes va antes que los de ese año con mes)", async () => {
    const { exportUserData, ana, tripRepository, milestoneRepository, eventRepository, experienceRepository, ideaReactionRepository, categoryRepository } = await setup();
    const finances = (await categoryRepository.findByUserId(ana.id)).find((c) => c.name === "Finanzas")!;
    await tripRepository.save({ id: "t-ana-2", userId: ana.id, countryCode: "ES", year: 2015, createdAt: new Date("2026-10-14T10:00:00Z") });
    await tripRepository.save({ id: "t-ana-3", userId: ana.id, countryCode: "IT", year: 2012, month: 8, createdAt: new Date("2026-10-14T10:00:00Z") });
    await milestoneRepository.save({ id: "m-ana-2", userId: ana.id, categoryKey: "deporte", title: "Media maratón", year: 2019, createdAt: new Date("2026-10-16T10:00:00Z") });
    await eventRepository.save({ id: "ev-ana-2", userId: ana.id, title: "Cumpleaños", day: "2026-10-05", categoryIds: [], createdAt: new Date("2026-10-13T10:00:00Z") });
    await ideaReactionRepository.save({ userId: ana.id, categoryId: finances.id, templateKey: "economia.1", reaction: "saved", reactedAt: new Date("2026-10-01T10:00:00Z") });
    await experienceRepository.save({ id: "e-ana-0", userId: ana.id, categoryId: finances.id, text: "Primera nota", createdAt: new Date("2026-09-01T10:00:00.000Z") });

    const result = await exportUserData({ id: ana.id, email: ana.email });
    if (!result.ok) throw new Error("exportación fallida");

    expect(result.value.trips.map((trip) => trip.country)).toEqual(["IT", "ES", "PT"]);
    expect(result.value.milestones.map((milestone) => milestone.title)).toEqual(["Media maratón", "Primer 10K"]);
    expect(result.value.events.map((event) => event.day)).toEqual(["2026-10-05", "2026-10-24"]);
    expect(result.value.ideaReactions.map((reaction) => reaction.templateKey)).toEqual(["economia.1", "economia.2"]);
    expect(result.value.experiences.map((experience) => experience.text)).toEqual(["Primera nota", "Este mes he ahorrado un poco"]);
  });

  it("no incluye nada de otros usuarios", async () => {
    const { exportUserData, ana, luis } = await setup();

    const result = await exportUserData({ id: ana.id, email: ana.email });

    const text = JSON.stringify(result.ok ? result.value : {});
    expect(text).not.toContain(luis.id);
    expect(text).not.toContain("luis@ejemplo.com");
    expect(result.ok && result.value.assessments.some((a) => a.score === 3)).toBe(false);
  });

  it("sin perfil ni datos devuelve un documento válido con listas vacías", async () => {
    const { exportUserData, authProvider } = await setup();
    const draft = await authProvider.register("nuevo@ejemplo.com", "Bici-Azul-Lluvia-47");

    const result = await exportUserData({ id: draft.id, email: draft.email });

    expect(result.ok && result.value.profile).toBeNull();
    expect(result.ok && result.value.categories).toEqual([]);
    expect(result.ok && result.value.assessments).toEqual([]);
    expect(result.ok && result.value.consents).toEqual([]);
    expect(result.ok && result.value.recommendations).toEqual([]);
  });
});

describe("DeleteAccount (RF-05, derecho al olvido)", () => {
  it("con la contraseña correcta borra evaluaciones, categorías, consentimientos, perfil y la cuenta de acceso", async () => {
    const { deleteAccount, ana, authProvider, assessmentRepository, categoryRepository, consentRepository, profileRepository, recommendationRepository, personalizedIdeaRepository, experienceRepository, ideaReactionRepository, eventRepository, tripRepository, milestoneRepository, favoriteRepository, financeRepository, learningGoalRepository, sportProfileRepository, adventureWishRepository, hobbyMarkRepository, relationshipProfileRepository, familyProfileRepository, importantDateRepository, volunteerProfileRepository, footprintRepository, healthHabitsRepository, sleepRitualRepository, habitCounterRepository, workProfileRepository, decisionRepository, luis } = await setup();

    const result = await deleteAccount({ userId: ana.id, email: ana.email, password: "Bici-Azul-Lluvia-47" });

    expect(result.ok).toBe(true);
    expect(await recommendationRepository.findByUserId(ana.id)).toEqual([]);
    expect(await personalizedIdeaRepository.findByUserId(ana.id)).toEqual([]);
    // RF-19: sus reacciones a las ideas se borran; las de otra persona, no.
    expect(await ideaReactionRepository.findByUserId(ana.id)).toEqual([]);
    expect(await ideaReactionRepository.findByUserId(luis.id)).toHaveLength(1);
    // RF-48: y sus eventos.
    expect(await eventRepository.findByUserId(ana.id)).toEqual([]);
    expect(await eventRepository.findByUserId(luis.id)).toHaveLength(1);
    expect(await tripRepository.findByUserId(ana.id)).toEqual([]);
    expect(await tripRepository.findByUserId(luis.id)).toHaveLength(1);
    expect(await milestoneRepository.findByUserId(ana.id)).toEqual([]);
    expect(await milestoneRepository.findByUserId(luis.id)).toHaveLength(1);
    expect(await favoriteRepository.findByUserId(ana.id)).toEqual([]);
    expect(await favoriteRepository.findByUserId(luis.id)).toHaveLength(1);
    expect(await financeRepository.findByUserId(ana.id)).toEqual([]);
    expect(await financeRepository.findByUserId(luis.id)).toHaveLength(1);
    expect(await learningGoalRepository.findByUserId(ana.id)).toEqual([]);
    expect(await learningGoalRepository.findByUserId(luis.id)).toHaveLength(1);
    expect(await sportProfileRepository.findByUserId(ana.id)).toBeNull();
    expect(await sportProfileRepository.findByUserId(luis.id)).not.toBeNull();
    expect(await adventureWishRepository.findByUserId(ana.id)).toEqual([]);
    expect(await adventureWishRepository.findByUserId(luis.id)).toHaveLength(1);
    expect(await hobbyMarkRepository.findByUserId(ana.id)).toEqual([]);
    expect(await hobbyMarkRepository.findByUserId(luis.id)).toHaveLength(1);
    expect(await relationshipProfileRepository.findByUserId(ana.id)).toBeUndefined();
    expect(await relationshipProfileRepository.findByUserId(luis.id)).toBeDefined();
    expect(await familyProfileRepository.findByUserId(ana.id)).toBeUndefined();
    expect(await familyProfileRepository.findByUserId(luis.id)).toBeDefined();
    expect(await importantDateRepository.findByUserId(ana.id)).toEqual([]);
    expect(await importantDateRepository.findByUserId(luis.id)).toHaveLength(1);
    expect(await volunteerProfileRepository.findByUserId(ana.id)).toBeUndefined();
    expect(await volunteerProfileRepository.findByUserId(luis.id)).toBeDefined();
    expect(await footprintRepository.findByUserId(ana.id)).toBeUndefined();
    expect(await footprintRepository.findByUserId(luis.id)).toBeDefined();
    expect(await healthHabitsRepository.findByUserId(ana.id)).toBeUndefined();
    expect(await healthHabitsRepository.findByUserId(luis.id)).toBeDefined();
    expect(await sleepRitualRepository.findByUserId(ana.id)).toBeUndefined();
    expect(await sleepRitualRepository.findByUserId(luis.id)).toBeDefined();
    expect(await habitCounterRepository.findByUserId(ana.id)).toEqual([]);
    expect(await habitCounterRepository.findByUserId(luis.id)).toHaveLength(1);
    expect(await workProfileRepository.findByUserId(ana.id)).toBeUndefined();
    expect(await workProfileRepository.findByUserId(luis.id)).toBeDefined();
    expect(await decisionRepository.findByUserId(ana.id)).toEqual([]);
    expect(await decisionRepository.findByUserId(luis.id)).toHaveLength(1);
    expect(await experienceRepository.findByUserId(ana.id)).toEqual([]);
    expect(await assessmentRepository.findByUserId(ana.id)).toEqual([]);
    expect(await categoryRepository.findByUserId(ana.id)).toEqual([]);
    expect(await consentRepository.findByUser(ana.id)).toEqual([]);
    expect(await profileRepository.findByUserId(ana.id)).toBeUndefined();
    await expect(authProvider.logIn("ana@ejemplo.com", "Bici-Azul-Lluvia-47")).rejects.toBeInstanceOf(AuthenticationError);
  });

  it("con una contraseña incorrecta se rechaza y no se borra nada", async () => {
    const { deleteAccount, ana, authProvider, assessmentRepository, profileRepository } = await setup();

    const result = await deleteAccount({ userId: ana.id, email: ana.email, password: "equivocada" });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBeInstanceOf(AuthenticationError);
    expect((await assessmentRepository.findByUserId(ana.id)).length).toBeGreaterThan(0);
    expect(await profileRepository.findByUserId(ana.id)).toBeDefined();
    await expect(authProvider.logIn("ana@ejemplo.com", "Bici-Azul-Lluvia-47")).resolves.toBeDefined();
  });

  it("una contraseña vacía es un error de validación y no borra nada", async () => {
    const { deleteAccount, ana, profileRepository } = await setup();

    const result = await deleteAccount({ userId: ana.id, email: ana.email, password: "" });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBeInstanceOf(ValidationError);
    expect(await profileRepository.findByUserId(ana.id)).toBeDefined();
  });

  it("la contraseña de otro usuario no sirve para borrar esta cuenta", async () => {
    const { deleteAccount, ana, profileRepository } = await setup();

    const result = await deleteAccount({ userId: ana.id, email: ana.email, password: "abcdefgh" });

    expect(result.ok).toBe(false);
    expect(await profileRepository.findByUserId(ana.id)).toBeDefined();
  });

  it("los datos y la cuenta de los demás usuarios quedan intactos", async () => {
    const { deleteAccount, ana, luis, authProvider, assessmentRepository, categoryRepository, profileRepository, recommendationRepository } = await setup();

    await deleteAccount({ userId: ana.id, email: ana.email, password: "Bici-Azul-Lluvia-47" });

    expect((await assessmentRepository.findByUserId(luis.id)).length).toBe(1);
    expect(await recommendationRepository.findByUserId(luis.id)).toHaveLength(1);
    expect((await categoryRepository.findByUserId(luis.id)).length).toBeGreaterThan(0);
    expect(await profileRepository.findByUserId(luis.id)).toBeDefined();
    await expect(authProvider.logIn("luis@ejemplo.com", "abcdefgh")).resolves.toBeDefined();
  });

  it("si falla el borrado de la cuenta de acceso, los pasos son repetibles y el reintento lo completa", async () => {
    const { ana, authProvider, deleteAccount } = await setup();
    let failures = 1;
    const original = authProvider.deleteUser.bind(authProvider);
    authProvider.deleteUser = async (id: string) => {
      if (failures-- > 0) throw new Error("Supabase no responde");
      return original(id);
    };

    await expect(deleteAccount({ userId: ana.id, email: ana.email, password: "Bici-Azul-Lluvia-47" })).rejects.toThrow();
    const retry = await deleteAccount({ userId: ana.id, email: ana.email, password: "Bici-Azul-Lluvia-47" });

    expect(retry.ok).toBe(true);
    await expect(authProvider.logIn("ana@ejemplo.com", "Bici-Azul-Lluvia-47")).rejects.toBeInstanceOf(AuthenticationError);
  });

  it("el único administrador no puede eliminar su cuenta: siempre debe existir uno", async () => {
    const { deleteAccount, ana, authProvider, profileRepository } = await setup();
    authProvider.assignRoleForTest("ana@ejemplo.com", "admin");

    const result = await deleteAccount({ userId: ana.id, email: ana.email, password: "Bici-Azul-Lluvia-47" });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBeInstanceOf(ConflictError);
    expect(await profileRepository.findByUserId(ana.id)).toBeDefined();
    await expect(authProvider.logIn("ana@ejemplo.com", "Bici-Azul-Lluvia-47")).resolves.toBeDefined();
  });

  it("un administrador sí puede eliminar su cuenta si existe otro administrador", async () => {
    const { deleteAccount, ana, authProvider } = await setup();
    authProvider.assignRoleForTest("ana@ejemplo.com", "admin");
    authProvider.assignRoleForTest("luis@ejemplo.com", "admin");

    const result = await deleteAccount({ userId: ana.id, email: ana.email, password: "Bici-Azul-Lluvia-47" });

    expect(result.ok).toBe(true);
    await expect(authProvider.logIn("ana@ejemplo.com", "Bici-Azul-Lluvia-47")).rejects.toBeInstanceOf(AuthenticationError);
  });

  describe("cuenta de demostración protegida (TFM-01)", () => {
    it("no se puede eliminar, ni con su contraseña: se explica que es de demostración", async () => {
      const { ana, profileRepository, ...ports } = await setup();
      const deleteAccount = createDeleteAccount({ ...ports, profileRepository, protectedEmail: "Ana@Ejemplo.com " });

      const result = await deleteAccount({ userId: ana.id, email: ana.email, password: "Bici-Azul-Lluvia-47" });

      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error.code).toBe("DEMO_ACCOUNT");
      expect(await profileRepository.findByUserId(ana.id)).toBeDefined();
    });

    it("las demás cuentas se eliminan como siempre", async () => {
      const { luis, authProvider, ...ports } = await setup();
      const deleteAccount = createDeleteAccount({ ...ports, authProvider, protectedEmail: "ana@ejemplo.com" });

      const result = await deleteAccount({ userId: luis.id, email: luis.email, password: "abcdefgh" });

      expect(result.ok).toBe(true);
      expect((await authProvider.listAllUsers()).map((user) => user.email)).toEqual(["ana@ejemplo.com"]);
    });
  });

  it("un fallo inesperado al comprobar la contraseña se propaga y no borra nada", async () => {
    const { deleteAccount, authProvider, ana, assessmentRepository } = await setup();
    authProvider.logIn = async () => {
      throw new Error("Supabase no responde");
    };

    await expect(deleteAccount({ userId: ana.id, email: ana.email, password: "Bici-Azul-Lluvia-47" })).rejects.toThrow("Supabase no responde");
    expect((await assessmentRepository.findByUserId(ana.id)).length).toBeGreaterThan(0);
  });

  it("la protección del último administrador se aplica antes de pedir la contraseña", async () => {
    const { deleteAccount, ana, authProvider } = await setup();
    authProvider.assignRoleForTest("ana@ejemplo.com", "admin");

    const result = await deleteAccount({ userId: ana.id, email: ana.email, password: "contraseña-mal" });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBeInstanceOf(ConflictError);
  });
});
