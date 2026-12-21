import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import type { CatalogUsageRepository } from "../domain/CatalogUsageRepository.js";

/** Adaptador real: dos funciones de la base (migración 0062). Lo prueba el E2E de administración. */
export class SupabaseCatalogUsageRepository implements CatalogUsageRepository {
  private readonly client: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.client = createServiceClient(url, serviceRoleKey);
  }

  async countUsers(exceptUserId: string): Promise<Map<string, number>> {
    const { data, error } = await this.client.rpc("catalog_category_users", { p_except_user: exceptUserId });
    if (error) throw new Error(`No se pudo leer el uso de las categorías: ${error.message}`);
    return new Map((data as { catalog_id: string; users: number }[]).map((row) => [row.catalog_id, row.users]));
  }

  async deleteIfUnused(catalogId: string, userId: string): Promise<boolean> {
    const { data, error } = await this.client.rpc("delete_unused_category", { p_catalog_id: catalogId, p_user_id: userId });
    if (error) throw new Error(`No se pudo eliminar la categoría: ${error.message}`);
    return data === true;
  }
}
