import { describe, expect, it } from "vitest";
import { createAddDecision, createDeleteDecision, createListDecisions, createReviewDecision } from "@modules/decisions/application/Decisions";
import { DECISION_FEELINGS, DECISION_INFLUENCES, isPendingReview, reviewReading } from "@modules/decisions/domain/Decision";
import { InMemoryDecisionRepository } from "@modules/decisions/infrastructure/InMemoryDecisionRepository";
import { createListCategories } from "@modules/categories/application/ListCategories";
import { InMemoryCategoryCatalogRepository } from "@modules/categories/infrastructure/InMemoryCategoryCatalogRepository";
import { InMemoryCategoryRepository } from "@modules/categories/infrastructure/InMemoryCategoryRepository";
import es from "@shared/ui/i18n/locales/es.json";
import en from "@shared/ui/i18n/locales/en.json";

async function setup() {
  const now = new Date("2026-12-27T10:00:00Z");
  const categoryRepository = new InMemoryCategoryRepository();
  const listCategories = createListCategories(categoryRepository, new InMemoryCategoryCatalogRepository());
  for (const userId of ["ana", "luis"]) await listCategories(userId);
  const categoryOf = async (userId: string, name: string) => (await categoryRepository.findByUserId(userId)).find((category) => category.name === name)!;
  const decisionRepository = new InMemoryDecisionRepository();
  const clock = { now: () => now };
  return {
    addDecision: createAddDecision({ decisionRepository, categoryRepository, clock }),
    listDecisions: createListDecisions(decisionRepository),
    reviewDecision: createReviewDecision({ decisionRepository, clock }),
    deleteDecision: createDeleteDecision(decisionRepository),
    categoryOf,
  };
}

const base = { userId: "ana", title: "  Ir al concierto  ", decidedOn: "2026-12-27", reviewOn: "2026-12-28" };

describe("diario de decisiones (RF-51)", () => {
  it("apunta una decisión con sus respuestas cerradas y una categoría propia; queda esperando revisión", async () => {
    const { addDecision, listDecisions, categoryOf } = await setup();
    const social = await categoryOf("ana", "Vida social");

    const result = await addDecision({ ...base, categoryId: social.id, influences: ["friends", "coin", "friends"], feeling: "excited", alternatives: "yes" });

    expect(result.ok).toBe(true);
    const listed = await listDecisions("ana");
    expect(listed.ok && listed.value).toEqual([
      { id: expect.any(String), title: "Ir al concierto", decidedOn: "2026-12-27", categoryId: social.id, influences: ["friends", "coin"], feeling: "excited", alternatives: "yes", reviewOn: "2026-12-28" },
    ]);
  });

  it("rechaza lo que no cuadra: sin título, opciones fuera de la lista, una categoría ajena, decidida en el futuro o revisión antes de decidir", async () => {
    const { addDecision, categoryOf } = await setup();
    const othersCategory = await categoryOf("luis", "Vida social");

    expect((await addDecision({ ...base, title: "   " })).ok).toBe(false);
    expect((await addDecision({ ...base, influences: ["oracle"] })).ok).toBe(false);
    expect((await addDecision({ ...base, feeling: "angry" })).ok).toBe(false);
    expect((await addDecision({ ...base, categoryId: othersCategory.id })).ok).toBe(false);
    expect((await addDecision({ ...base, decidedOn: "2027-01-05", reviewOn: "2027-01-06" })).ok).toBe(false);
    expect((await addDecision({ ...base, reviewOn: "2026-12-27" })).ok).toBe(false);
  });

  it("al revisarla, guarda cómo salió y si se repetiría, y deja de esperar revisión", async () => {
    const { addDecision, reviewDecision, listDecisions } = await setup();
    const added = await addDecision(base);
    const id = added.ok ? added.value.id : "";

    const reviewed = await reviewDecision({ userId: "ana", decisionId: id, outcome: "bad", wouldRepeat: "yes" });

    expect(reviewed.ok && reviewed.value).toMatchObject({ outcome: "bad", wouldRepeat: "yes", reviewedAt: "2026-12-27T10:00:00.000Z" });
    const listed = await listDecisions("ana");
    expect(listed.ok && isPendingReview(listed.value[0], "2026-12-28")).toBe(false);
  });

  it("«aún no se sabe» la deja pendiente con la nueva fecha, sin guardar resultado", async () => {
    const { addDecision, reviewDecision } = await setup();
    const added = await addDecision(base);
    const id = added.ok ? added.value.id : "";

    const later = await reviewDecision({ userId: "ana", decisionId: id, outcome: "unknown", nextReviewOn: "2027-01-28" });

    expect(later.ok && later.value).toMatchObject({ reviewOn: "2027-01-28" });
    expect(later.ok && later.value.outcome).toBeUndefined();
    expect((await reviewDecision({ userId: "ana", decisionId: id, outcome: "unknown" })).ok).toBe(false);
    expect((await reviewDecision({ userId: "ana", decisionId: id, outcome: "good" })).ok).toBe(false);
  });

  it("nadie revisa ni borra una decisión ajena", async () => {
    const { addDecision, reviewDecision, deleteDecision, listDecisions } = await setup();
    const added = await addDecision(base);
    const id = added.ok ? added.value.id : "";

    expect((await reviewDecision({ userId: "luis", decisionId: id, outcome: "good", wouldRepeat: "yes" })).ok).toBe(false);
    expect((await deleteDecision({ userId: "luis", decisionId: id })).ok).toBe(false);
    expect((await deleteDecision({ userId: "ana", decisionId: id })).ok).toBe(true);
    const listed = await listDecisions("ana");
    expect(listed.ok && listed.value).toEqual([]);
  });

  it("espera revisión desde su día y hasta que se revisa", () => {
    const decision = { reviewOn: "2026-12-28" };
    expect(isPendingReview(decision, "2026-12-27")).toBe(false);
    expect(isPendingReview(decision, "2026-12-28")).toBe(true);
    expect(isPendingReview({ ...decision, outcome: "good" as const }, "2027-02-01")).toBe(false);
  });

  it("describe las dos respuestas juntas sin juzgar: salir mal no significa haber decidido mal", () => {
    expect(reviewReading("bad", "yes")).toBe("badButRight");
    expect(reviewReading("good", "no")).toBe("goodButLucky");
    expect(reviewReading("good", "yes")).toBe("goodAndRight");
    expect(reviewReading("bad", "no")).toBe("badAndLearned");
    expect(reviewReading("mixed", "unsure")).toBe("noted");
  });

  it("las opciones del catálogo tienen clave única y texto en español y en inglés", () => {
    for (const [list, keys] of [["influenciasOpciones", DECISION_INFLUENCES], ["sentimientos", DECISION_FEELINGS]] as const) {
      expect(new Set(keys).size).toBe(keys.length);
      for (const key of keys) {
        expect((es.decisiones[list] as Record<string, string>)[key], `es: ${list}.${key}`).toBeTruthy();
        expect((en.decisiones[list] as Record<string, string>)[key], `en: ${list}.${key}`).toBeTruthy();
      }
    }
  });
});
