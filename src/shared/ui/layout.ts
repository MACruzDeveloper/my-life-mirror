/**
 * Anchos máximos del contenido (px), en un solo sitio (docs/design-review.md).
 * - `form`: las pantallas públicas de cuenta; cabe el rastro más largo («Inicio / Iniciar sesión / Recuperar contraseña»).
 * - `narrow` y `prose`: bloques de lectura (un aviso, un texto largo).
 * - `page`: las páginas protegidas; las migas se alinean con él.
 * - `wide`: las páginas con menú lateral (Mi perfil) y la entrevista.
 */
export const LAYOUT = { form: 440, narrow: 560, prose: 640, page: 1100, wide: 1440 } as const;
