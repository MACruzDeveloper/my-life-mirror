/**
 * Puerto — ADM-02: quién usa cada categoría del catálogo. "Usarla" es tenerla activa o tener algo
 * guardado en ella; la copia vacía que la app crea a cada persona no cuenta.
 */
export interface CatalogUsageRepository {
  /** Personas que usan cada categoría, por su id del catálogo, sin contar a `exceptUserId`. Las que no usa nadie no están. */
  countUsers(exceptUserId: string): Promise<Map<string, number>>;
  /** Borra una creada desde administración, con lo que `userId` tenga en ella, solo si nadie más la usa: comprueba y borra en una sola operación. `false`: no se ha borrado. */
  deleteIfUnused(catalogId: string, userId: string): Promise<boolean>;
}
