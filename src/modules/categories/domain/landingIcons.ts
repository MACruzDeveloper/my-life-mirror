/** ADM-06: los iconos que puede llevar la página de una categoría creada desde administración. Cada uno, con su dibujo en `ui/categoryIcons.ts`. */
export const LANDING_ICONS = ["palette", "music", "book", "camera", "food", "garden", "pet", "travel", "home", "games", "science", "coffee", "theater", "craft", "idea", "star"] as const;
export type LandingIcon = (typeof LANDING_ICONS)[number];

export function isLandingIcon(value: string): value is LandingIcon {
  return (LANDING_ICONS as readonly string[]).includes(value);
}
