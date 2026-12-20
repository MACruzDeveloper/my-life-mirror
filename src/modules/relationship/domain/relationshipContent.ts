import content from "./catalog/content.json" with { type: "json" };
import type { RelationshipStage } from "./RelationshipProfile.js";

/**
 * RF-49 (Pareja): el contenido de los bloques de la página, curado como datos
 * (CAT-01): aquí las claves, el orden y los enlaces; los textos, en
 * `relacion.<bloque>.<clave>`. Las apps de citas se nombran (decisión del autor,
 * 18 dic. 2026: son conocidas por casi todo el mundo), con un aviso de que la
 * app no tiene relación con ninguna. Nada de esto guarda datos.
 */
export interface MeetPeopleWay {
  readonly key: string;
  /** Si tiene "Buscar cerca de ti" en Google Maps (el texto, en `relacion.conocerGente.formas.<clave>.buscar`). */
  readonly mapsQuery?: boolean;
  /** Un enlace dentro de la app. */
  readonly link?: string;
}

export interface DatingApp {
  readonly key: string;
  readonly url: string;
}

export const RELATIONSHIP_CONTENT = content as {
  readonly care: readonly string[];
  readonly stagePlans: Readonly<Record<RelationshipStage, readonly string[]>>;
  readonly therapy: readonly string[];
  readonly meetPeople: readonly MeetPeopleWay[];
  readonly datingApps: readonly DatingApp[];
  readonly safety: readonly string[];
  readonly singleWell: readonly string[];
  readonly breakup: readonly string[];
  /** Para todo el mundo, con pareja o sin ella; solo informa. */
  readonly intimacy: readonly string[];
};
