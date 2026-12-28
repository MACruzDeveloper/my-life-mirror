import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { AlternativesAnswer, Decision, DecisionOutcome, DecisionRepository, RepeatAnswer } from "../domain/Decision.js";

interface DecisionRow {
  id: string;
  user_id: string;
  title: string;
  decided_on: string;
  category_id: string | null;
  influences: string[];
  feeling: string | null;
  alternatives: AlternativesAnswer | null;
  review_on: string;
  outcome: DecisionOutcome | null;
  would_repeat: RepeatAnswer | null;
  reviewed_at: string | null;
  created_at: string;
}

const COLUMNS = "id, user_id, title, decided_on, category_id, influences, feeling, alternatives, review_on, outcome, would_repeat, reviewed_at, created_at";

function toDecision(row: DecisionRow): Decision {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    decidedOn: row.decided_on,
    ...(row.category_id !== null ? { categoryId: row.category_id } : {}),
    influences: row.influences,
    ...(row.feeling !== null ? { feeling: row.feeling } : {}),
    ...(row.alternatives !== null ? { alternatives: row.alternatives } : {}),
    reviewOn: row.review_on,
    ...(row.outcome !== null ? { outcome: row.outcome } : {}),
    ...(row.would_repeat !== null ? { wouldRepeat: row.would_repeat } : {}),
    ...(row.reviewed_at !== null ? { reviewedAt: new Date(row.reviewed_at) } : {}),
    createdAt: new Date(row.created_at),
  };
}

/** Adaptador real (migración 0065). Sin test propio: solo mapea filas, como el resto de adaptadores Supabase. */
export class SupabaseDecisionRepository implements DecisionRepository {
  private readonly client: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.client = createServiceClient(url, serviceRoleKey);
  }

  async findByUserId(userId: string): Promise<Decision[]> {
    const { data, error } = await this.client.from("decisions").select(COLUMNS).eq("user_id", userId);
    if (error) throw new Error(`No se pudieron leer las decisiones: ${error.message}`);
    return (data as DecisionRow[]).map(toDecision);
  }

  async findById(userId: string, decisionId: string): Promise<Decision | undefined> {
    const { data, error } = await this.client.from("decisions").select(COLUMNS).eq("user_id", userId).eq("id", decisionId).maybeSingle();
    if (error) throw new Error(`No se pudo leer la decisión: ${error.message}`);
    return data ? toDecision(data as DecisionRow) : undefined;
  }

  async save(decision: Decision): Promise<void> {
    const { error } = await this.client.from("decisions").upsert({
      id: decision.id,
      user_id: decision.userId,
      title: decision.title,
      decided_on: decision.decidedOn,
      category_id: decision.categoryId ?? null,
      influences: [...decision.influences],
      feeling: decision.feeling ?? null,
      alternatives: decision.alternatives ?? null,
      review_on: decision.reviewOn,
      outcome: decision.outcome ?? null,
      would_repeat: decision.wouldRepeat ?? null,
      reviewed_at: decision.reviewedAt?.toISOString() ?? null,
      created_at: decision.createdAt.toISOString(),
    });
    if (error) throw new Error(`No se pudo guardar la decisión: ${error.message}`);
  }

  async delete(userId: string, decisionId: string): Promise<boolean> {
    const { data, error } = await this.client.from("decisions").delete().eq("user_id", userId).eq("id", decisionId).select("id");
    if (error) throw new Error(`No se pudo borrar la decisión: ${error.message}`);
    return (data ?? []).length > 0;
  }

  async deleteByUserId(userId: string): Promise<void> {
    const { error } = await this.client.from("decisions").delete().eq("user_id", userId);
    if (error) throw new Error(`No se pudieron borrar las decisiones: ${error.message}`);
  }
}
