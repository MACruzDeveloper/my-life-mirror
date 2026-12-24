import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "#shared/infrastructure/supabaseServiceClient.js";
import { LANDING_FILE_TYPES, type LandingFileStorage, MAX_LANDING_FILE_BYTES } from "../domain/LandingContent.js";

const BUCKET = "landing";

/**
 * Los archivos de las páginas, en Supabase Storage. El depósito es público para
 * leer (son contenido de la app, no de nadie) y solo se escribe con una dirección
 * firmada por el servidor. Se crea solo la primera vez, con su tope de tamaño y
 * sus tipos admitidos: los comprueba Supabase al subir.
 */
export class SupabaseLandingFileStorage implements LandingFileStorage {
  private readonly client: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.client = createServiceClient(url, serviceRoleKey);
  }

  async createUploadUrl(path: string): Promise<string> {
    const bucket = await this.client.storage.getBucket(BUCKET);
    if (bucket.error) {
      const created = await this.client.storage.createBucket(BUCKET, { public: true, fileSizeLimit: MAX_LANDING_FILE_BYTES, allowedMimeTypes: Object.keys(LANDING_FILE_TYPES) });
      if (created.error) throw new Error(`No se pudo crear el depósito de archivos: ${created.error.message}`);
    }
    const { data, error } = await this.client.storage.from(BUCKET).createSignedUploadUrl(path);
    if (error) throw new Error(`No se pudo preparar la subida: ${error.message}`);
    return data.signedUrl;
  }

  publicUrl(path: string): string {
    return this.client.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }

  async delete(path: string): Promise<void> {
    const { error } = await this.client.storage.from(BUCKET).remove([path]);
    if (error) throw new Error(`No se pudo borrar el archivo: ${error.message}`);
  }
}
