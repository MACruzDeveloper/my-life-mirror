/** Las miniaturas (generadas con IA y revisadas por el autor), `src/assets/adventure/<clave>.webp`. */
const THUMBS = import.meta.glob<string>("../../../assets/adventure/*.webp", { eager: true, import: "default" });

/** La URL de la miniatura, o `undefined` si todavía no hay (la tarjeta enseña el icono de su medio). */
export function activityThumb(key: string): string | undefined {
  return THUMBS[`../../../assets/adventure/${key}.webp`];
}
