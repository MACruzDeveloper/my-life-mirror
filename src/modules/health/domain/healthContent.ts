import content from "./catalog/content.json" with { type: "json" };

/** Un sitio de fuera, con su enlace (y su teléfono, si lo tiene). El nombre, en las traducciones. */
export interface HealthLink {
  readonly key: string;
  readonly url: string;
  readonly phone?: string;
}

/**
 * RF-49 (Salud): lo que solo informa, como datos (CAT-01). Textos en
 * `salud.quien`, `salud.basico`, `salud.ritual`, `salud.naturaleza`, `salud.terapias`, `salud.aTuManera` y `salud.enlaces`. Sin consejos
 * médicos ni dietas: hábitos con fuentes oficiales (OMS, Ministerio de Sanidad)
 * y a quién acudir (decisión del autor, 20 dic. 2026).
 */
export const HEALTH_CONTENT: {
  /** "Quién te puede ayudar": siempre a la vista, para todo el mundo. */
  readonly professionals: readonly string[];
  readonly links: readonly HealthLink[];
  /** "Lo básico": cada tarjeta, con sus fuentes. */
  readonly basics: readonly { readonly key: string; readonly links?: readonly string[] }[];
  /** Fase 2: «La naturaleza es salud». */
  readonly nature: readonly { readonly key: string; readonly links?: readonly string[] }[];
  /** Fase 2: otras terapias con evidencia (criterio del NCCIH y Cochrane); fuera, las pseudoterapias. */
  readonly therapies: readonly { readonly key: string; readonly links?: readonly string[] }[];
  /** Fase 2: «Salud a tu manera», para todo el mundo y sin preguntar nada. */
  readonly forEveryone: readonly string[];
  readonly sleepTips: readonly string[];
  /** El ejemplo de ritual (el del autor): la hora y la clave de su texto. */
  readonly ritualTemplate: readonly { readonly time: string; readonly step: string }[];
} = content;

/** El enlace de fuera con esa clave (está en el catálogo: si no, el test de integridad avisa). */
export function healthLink(key: string): HealthLink {
  return HEALTH_CONTENT.links.find((link) => link.key === key)!;
}
