/**
 * RF-49 (Pareja): "Tu situación". Sin pareja, con pareja o prefiero no decirlo
 * (la página enseña entonces las dos partes) y, con pareja, el año en que
 * empezasteis: la cuenta de años avanza sola. Nunca el género de la pareja ni
 * la orientación. Pareja es sensible: solo se guarda con ella activa (con el
 * consentimiento); privado, no va a la IA ni se comparte. Decisión del autor,
 * 18 dic. 2026: se guarda aquí, no en Mi perfil.
 */
export const RELATIONSHIP_STATUSES = ["single", "partnered", "undisclosed"] as const;
export type RelationshipStatus = (typeof RELATIONSHIP_STATUSES)[number];

/** Las etapas de una relación, por años juntos: cada una con sus planes. */
export const RELATIONSHIP_STAGES = ["beginning", "building", "renewing", "rediscovering"] as const;
export type RelationshipStage = (typeof RELATIONSHIP_STAGES)[number];

/** El año más antiguo que se acepta (unos 85 años juntos). */
export const MIN_SINCE_YEAR = 1940;

export interface RelationshipProfile {
  readonly userId: string;
  readonly status: RelationshipStatus;
  /** Solo con pareja. */
  readonly sinceYear?: number;
  readonly updatedAt: Date;
}

/** Menos de 2 años, de 2 a 6, de 7 a 19, y 20 o más. */
export function relationshipStage(sinceYear: number, currentYear: number): RelationshipStage {
  const years = currentYear - sinceYear;
  if (years < 2) return "beginning";
  if (years < 7) return "building";
  if (years < 20) return "renewing";
  return "rediscovering";
}

/** Puerto — ADR-03 apartado 3.3. Una fila por persona. */
export interface RelationshipProfileRepository {
  findByUserId(userId: string): Promise<RelationshipProfile | undefined>;
  /** Crea o sustituye la de esa persona. */
  save(profile: RelationshipProfile): Promise<void>;
  /** RF-05. Repetible. */
  deleteByUserId(userId: string): Promise<void>;
}
