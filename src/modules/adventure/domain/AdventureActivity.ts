import catalog from "./catalog/activities.json" with { type: "json" };

/**
 * RF-49 (Aventura): "Experiencias para probar". Catálogo cerrado (CAT-01): cada
 * actividad con su medio, cuánta adrenalina tiene, la edad mínima habitual y un
 * precio orientativo (1 económica, 2 media, 3 cara). Los textos (qué es, qué
 * necesitas, qué buscar en el mapa) viven en las traducciones,
 * `aventura.actividades.<clave>`. Sin caza (decisión del autor, 17 dic. 2026).
 */
export const ADVENTURE_ELEMENTS = ["air", "water", "land", "snow"] as const;
export type AdventureElement = (typeof ADVENTURE_ELEMENTS)[number];

export const ADVENTURE_THRILLS = ["calm", "medium", "high"] as const;
export type AdventureThrill = (typeof ADVENTURE_THRILLS)[number];

export interface AdventureActivity {
  readonly key: string;
  readonly element: AdventureElement;
  readonly thrill: AdventureThrill;
  /** La edad mínima que suelen pedir las empresas; cada una pone la suya. */
  readonly minAge: number;
  readonly price: 1 | 2 | 3;
  /** Otras páginas donde también se ve (RF-49, 18 dic.): la misma tarjeta y la misma marca, que se guarda aquí. */
  readonly alsoIn?: readonly string[];
}

export const ADVENTURE_ACTIVITIES = catalog as readonly AdventureActivity[];

export function isAdventureActivityKey(key: unknown): key is string {
  return typeof key === "string" && ADVENTURE_ACTIVITIES.some((activity) => activity.key === key);
}

/** "Buscar cerca de ti": Google Maps centra la búsqueda donde esté la persona. Sin empresas concretas. */
export function mapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
