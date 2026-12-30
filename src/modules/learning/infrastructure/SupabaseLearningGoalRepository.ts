import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { FieldCipher } from "#shared/infrastructure/crypto/fieldCipher.js";
import type { LearningGoal, LearningGoalRepository, LearningKind, LearningStatus } from "../domain/LearningGoal.js";

interface LearningGoalRow {
  id: string;
  user_id: string;
  kind: LearningKind;
  /** Cifrado (SEC-06). */
  title: string;
  status: LearningStatus;
  due_on: string | null;
  achieved_on: string | null;
  created_at: string;
}

/** Adaptador real (migración 0040). Sin test propio: solo mapea filas, como el resto de adaptadores Supabase. */
export class SupabaseLearningGoalRepository implements LearningGoalRepository {
  private readonly client: SupabaseClient;

  /** SEC-06: lo íntimo se guarda cifrado. */
  private readonly cipher: FieldCipher;

  constructor(url: string, serviceRoleKey: string, cipher: FieldCipher) {
    this.client = createServiceClient(url, serviceRoleKey);
    this.cipher = cipher;
  }

  async findByUserId(userId: string): Promise<LearningGoal[]> {
    const { data, error } = await this.client
      .from("learning_goals")
      .select("id, user_id, kind, title, status, due_on, achieved_on, created_at")
      .eq("user_id", userId)
      .order("created_at");
    if (error) throw new Error(`No se pudieron leer los retos de aprendizaje: ${error.message}`);
    return (data as LearningGoalRow[]).map((row) => ({
      id: row.id,
      userId: row.user_id,
      kind: row.kind,
      title: this.cipher.decrypt(row.title),
      status: row.status,
      ...(row.due_on !== null ? { dueOn: row.due_on } : {}),
      ...(row.achieved_on !== null ? { achievedOn: row.achieved_on } : {}),
      createdAt: new Date(row.created_at),
    }));
  }

  async save(goal: LearningGoal): Promise<void> {
    const { error } = await this.client.from("learning_goals").upsert({
      id: goal.id,
      user_id: goal.userId,
      kind: goal.kind,
      title: this.cipher.encrypt(goal.title),
      status: goal.status,
      due_on: goal.dueOn ?? null,
      achieved_on: goal.achievedOn ?? null,
      created_at: goal.createdAt.toISOString(),
    });
    if (error) throw new Error(`No se pudo guardar el reto de aprendizaje: ${error.message}`);
  }

  async delete(userId: string, goalId: string): Promise<boolean> {
    const { data, error } = await this.client.from("learning_goals").delete().eq("user_id", userId).eq("id", goalId).select("id");
    if (error) throw new Error(`No se pudo borrar el reto de aprendizaje: ${error.message}`);
    return (data ?? []).length > 0;
  }

  async deleteByUserId(userId: string): Promise<void> {
    const { error } = await this.client.from("learning_goals").delete().eq("user_id", userId);
    if (error) throw new Error(`No se pudieron borrar los retos de aprendizaje: ${error.message}`);
  }
}
