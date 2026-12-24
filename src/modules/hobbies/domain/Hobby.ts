import catalog from "./catalog/hobbies.json" with { type: "json" };

/**
 * RF-49 (Vida social): "Tus aficiones", el ocio dentro de Vida social (decisión
 * del autor, 18 dic. 2026). Catálogo cerrado (CAT-01): cada afición con dónde se
 * hace (en casa o fuera) y con quién (sola, en grupo o de las dos formas). Sin
 * las de Deporte ni las de Aventura, que tienen su página; tocar un instrumento
 * va en Formación. Los textos (qué es y qué buscar en el mapa) viven en las
 * traducciones, `aficiones.lista.<clave>`.
 */
export const HOBBY_PLACES = ["home", "out"] as const;
export type HobbyPlace = (typeof HOBBY_PLACES)[number];

export const HOBBY_COMPANY = ["alone", "group", "both"] as const;
export type HobbyCompany = (typeof HOBBY_COMPANY)[number];

export interface Hobby {
  readonly key: string;
  readonly place: HobbyPlace;
  readonly company: HobbyCompany;
  /** Otras páginas donde también se ve (RF-49, 18 dic.): la misma tarjeta y las mismas marcas, que se guardan aquí. */
  readonly alsoIn?: readonly string[];
}

export const HOBBIES = catalog as readonly Hobby[];

export function isHobbyKey(key: unknown): key is string {
  return typeof key === "string" && HOBBIES.some((hobby) => hobby.key === key);
}
