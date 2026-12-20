/**
 * RF-49 (Vida social): una afición marcada como "Me gusta" o "Quiero probar".
 * Una sola marca por afición; solo la clave del catálogo, nada de texto libre.
 * Privado: no va a la IA ni se comparte.
 */
export const HOBBY_MARKS = ["likes", "wantsToTry"] as const;
export type HobbyMarkKind = (typeof HOBBY_MARKS)[number];

export interface HobbyMark {
  readonly userId: string;
  readonly hobbyKey: string;
  readonly mark: HobbyMarkKind;
  readonly createdAt: Date;
}

/** Puerto — ADR-03 apartado 3.3. Una fila por persona y afición. */
export interface HobbyMarkRepository {
  /** Las del usuario. */
  findByUserId(userId: string): Promise<HobbyMark[]>;
  /** Si ya estaba, cambia la marca y conserva la fecha. */
  save(mark: HobbyMark): Promise<void>;
  /** Si no estaba, no hace nada. */
  remove(userId: string, hobbyKey: string): Promise<void>;
  /** Borra todas las del usuario (RF-05). Repetible. */
  deleteByUserId(userId: string): Promise<void>;
}
