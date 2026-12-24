import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { CarLabel, Footprint, FootprintRepository, HomeRating } from "../domain/Footprint.js";

interface FootprintRow {
  user_id: string;
  doing: string[];
  wanted: string[];
  home_rating: HomeRating | null;
  car_label: CarLabel | null;
  updated_at: string;
}

/** Adaptador real (migración 0054). Sin test propio: solo mapea filas, como el resto de adaptadores Supabase. */
export class SupabaseFootprintRepository implements FootprintRepository {
  private readonly client: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.client = createServiceClient(url, serviceRoleKey);
  }

  async findByUserId(userId: string): Promise<Footprint | undefined> {
    const { data, error } = await this.client.from("footprints").select("user_id, doing, wanted, home_rating, car_label, updated_at").eq("user_id", userId).maybeSingle();
    if (error) throw new Error(`No se pudo leer la huella: ${error.message}`);
    if (!data) return undefined;
    const row = data as FootprintRow;
    return { userId: row.user_id, doing: row.doing, wanted: row.wanted, ...(row.home_rating ? { homeRating: row.home_rating } : {}), ...(row.car_label ? { carLabel: row.car_label } : {}), updatedAt: new Date(row.updated_at) };
  }

  async save(footprint: Footprint): Promise<void> {
    const { error } = await this.client
      .from("footprints")
      .upsert(
        { user_id: footprint.userId, doing: footprint.doing, wanted: footprint.wanted, home_rating: footprint.homeRating ?? null, car_label: footprint.carLabel ?? null, updated_at: footprint.updatedAt.toISOString() },
        { onConflict: "user_id" },
      );
    if (error) throw new Error(`No se pudo guardar la huella: ${error.message}`);
  }

  async deleteByUserId(userId: string): Promise<void> {
    const { error } = await this.client.from("footprints").delete().eq("user_id", userId);
    if (error) throw new Error(`No se pudo borrar la huella: ${error.message}`);
  }
}
