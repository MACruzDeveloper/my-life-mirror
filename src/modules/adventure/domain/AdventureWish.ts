/**
 * RF-49 (Aventura): una actividad marcada como "Quiero probarlo". Solo la clave
 * del catálogo y cuándo se marcó: nada de texto libre. Privado: no va a la IA ni
 * se comparte.
 */
export interface AdventureWish {
  readonly userId: string;
  readonly activityKey: string;
  readonly createdAt: Date;
}

/** Puerto — ADR-03 apartado 3.3. Una fila por persona y actividad. */
export interface AdventureWishRepository {
  /** Las del usuario, de la más antigua a la más reciente. */
  findByUserId(userId: string): Promise<AdventureWish[]>;
  /** Si ya estaba, no hace nada. */
  add(wish: AdventureWish): Promise<void>;
  /** Si no estaba, no hace nada. */
  remove(userId: string, activityKey: string): Promise<void>;
  /** Borra todas las del usuario (RF-05). Repetible. */
  deleteByUserId(userId: string): Promise<void>;
}
