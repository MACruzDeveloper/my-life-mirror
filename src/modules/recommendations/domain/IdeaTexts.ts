import type { Locale } from "#shared/domain/locales.js";
import type { IdeaCandidate } from "./IdeaWriter.js";

/** Puerto: textos curados que la IA puede usar, leídos en el servidor (RF-40). */
export interface IdeaTexts {
  /** Ideas del catálogo de una categoría estándar, en ese idioma; vacío si no tiene propias. */
  candidatesFor(categoryKey: string, locale: Locale): IdeaCandidate[];
  /** DEV-01: los textos de esas ideas del catálogo, en ese idioma; las claves sin texto se descartan. */
  templateTexts(keys: readonly string[], locale: Locale): IdeaCandidate[];
  /** Textos de las opciones de RF-41, en ese idioma; las desconocidas se descartan. */
  experienceLabels(tags: readonly string[], locale: Locale): string[];
  /** RF-46: textos de la profesión y las aficiones del perfil, en ese idioma; lo desconocido se descarta. */
  profileLabels(profile: { occupation?: string; hobbies?: readonly string[] }, locale: Locale): { occupation?: string; hobbies: string[] };
  /** RF-45: textos de las situaciones de RF-42, en ese idioma; las desconocidas se descartan. */
  situationLabels(keys: readonly string[], locale: Locale): string[];
}
