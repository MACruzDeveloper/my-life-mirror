import { z } from "zod";
import { MAX_ID_LENGTH } from "./authLimits.js";

/**
 * Los parámetros de URL que se repiten entre controladores, con su `.max()` (AGENTS.md,
 * apartado Seguridad). La plantilla los valida antes del caso de uso: si falta uno
 * obligatorio o no encaja, 400 (antes, un `id` vacío llegaba al caso de uso y era un 404).
 * Los de un solo controlador van en él.
 */
export const IdQuery = z.object({ id: z.string().min(1).max(MAX_ID_LENGTH) });

/** La clave de una categoría del catálogo (`salud`, `vidaSocial`…) o de una creada desde el panel. */
export const CategoryKeyParam = z.string().min(1).max(MAX_ID_LENGTH);
/** El idioma de la interfaz (`es`, `en`). */
export const LocaleParam = z.string().min(1).max(10);
/** La clave de un elemento de un catálogo curado (un hábito, una afición, una actividad). */
export const CatalogKeyParam = z.string().min(1).max(40);
