import { describe, expect, it } from "vitest";
import { createAddLearningGoal, createDeleteLearningGoal, createListLearningGoals, createUpdateLearningGoal } from "@modules/learning/application/LearningGoals";
import { MAX_LEARNING_GOALS } from "@modules/learning/domain/LearningGoal";
import { InMemoryLearningGoalRepository } from "@modules/learning/infrastructure/InMemoryLearningGoalRepository";

function setup() {
  const learningGoalRepository = new InMemoryLearningGoalRepository();
  let now = new Date("2026-12-16T10:00:00Z");
  const clock = { now: () => now };
  return {
    learningGoalRepository,
    setNow: (date: string) => (now = new Date(date)),
    add: createAddLearningGoal({ learningGoalRepository, clock }),
    update: createUpdateLearningGoal({ learningGoalRepository, clock }),
    list: createListLearningGoals(learningGoalRepository),
    remove: createDeleteLearningGoal(learningGoalRepository),
  };
}

describe("Tus retos de aprendizaje (RF-49, Formación)", () => {
  it("guarda el reto con su tipo, su fecha y su estado; al conseguirlo apunta el día, y cada persona ve solo los suyos", async () => {
    const { add, list, setNow } = setup();
    await add({ userId: "ana", kind: "language", title: " Advanced de inglés ", status: "inProgress", dueOn: "2027-03-15" });
    setNow("2026-12-17T10:00:00Z");
    await add({ userId: "ana", kind: "license", title: "Carné de moto", status: "achieved" });
    await add({ userId: "luis", kind: "book", title: "Sapiens", status: "pending" });

    const listed = await list("ana");

    expect(listed.ok && listed.value).toEqual([
      { id: expect.any(String), kind: "language", title: "Advanced de inglés", status: "inProgress", dueOn: "2027-03-15" },
      { id: expect.any(String), kind: "license", title: "Carné de moto", status: "achieved", achievedOn: "2026-12-17" },
    ]);
  });

  it("rechaza lo que no tiene sentido (tipo o estado que no existen, sin título, fecha que no existe) y tiene un tope", async () => {
    const { add, learningGoalRepository } = setup();
    for (const input of [
      { kind: "hobby", title: "x", status: "pending" },
      { kind: "course", title: "x", status: "done" },
      { kind: "course", title: "   ", status: "pending" },
      { kind: "course", title: "x".repeat(81), status: "pending" },
      { kind: "course", title: "x", status: "pending", dueOn: "2027-02-30" },
    ]) {
      expect((await add({ userId: "ana", ...input })).ok, JSON.stringify(input)).toBe(false);
    }
    for (let index = 0; index < MAX_LEARNING_GOALS; index++) {
      await learningGoalRepository.save({ id: `g${index}`, userId: "ana", kind: "course", title: "x", status: "pending", createdAt: new Date() });
    }
    expect((await add({ userId: "ana", kind: "course", title: "Uno más", status: "pending" })).ok).toBe(false);
  });

  it("solo se cambian y se borran los propios; el día en que se consiguió se mantiene, y se quita si vuelve a estar en marcha", async () => {
    const { add, update, remove, list, setNow } = setup();
    const added = await add({ userId: "ana", kind: "course", title: "Excel avanzado", status: "pending" });
    const id = added.ok ? added.value.id : "";

    const foreign = await update({ userId: "luis", id, kind: "course", title: "Excel avanzado", status: "achieved" });
    expect(!foreign.ok && foreign.error.code).toBe("NOT_FOUND");
    expect((await remove({ userId: "luis", id })).ok).toBe(false);

    await update({ userId: "ana", id, kind: "course", title: "Excel avanzado", status: "achieved" });
    setNow("2027-01-10T10:00:00Z");
    const renamed = await update({ userId: "ana", id, kind: "course", title: "Excel y tablas dinámicas", status: "achieved" });
    expect(renamed.ok && renamed.value.achievedOn).toBe("2026-12-16");
    const reopened = await update({ userId: "ana", id, kind: "course", title: "Excel y tablas dinámicas", status: "inProgress" });
    expect(reopened.ok && reopened.value.achievedOn).toBeUndefined();

    expect((await remove({ userId: "ana", id })).ok).toBe(true);
    const listed = await list("ana");
    expect(listed.ok && listed.value).toEqual([]);
  });
});
