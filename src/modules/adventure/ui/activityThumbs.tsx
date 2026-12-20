import { createElement } from "react";
import Box from "@mui/material/Box";
import DownhillSkiingIcon from "@mui/icons-material/DownhillSkiing";
import HikingIcon from "@mui/icons-material/Hiking";
import KayakingIcon from "@mui/icons-material/Kayaking";
import ParaglidingIcon from "@mui/icons-material/Paragliding";
import type { AdventureActivity, AdventureElement } from "@modules/adventure/domain/AdventureActivity";
import { activityThumb } from "./activityThumbUrls";

const ELEMENT_ICONS: Record<AdventureElement, typeof HikingIcon> = { air: ParaglidingIcon, water: KayakingIcon, land: HikingIcon, snow: DownhillSkiingIcon };

/** Alturas distintas para que el masonry respire: salen de la posición en el catálogo, así no cambian al filtrar. */
const RATIOS = ["4 / 3", "1 / 1", "3 / 2"] as const;

/** `fill`: ocupa el alto de su caja (la ventana), en vez de la proporción de la tarjeta. */
export function ActivityThumb({ activity, index, fill = false }: { activity: AdventureActivity; index: number; fill?: boolean }) {
  const url = activityThumb(activity.key);
  const aspectRatio = fill ? undefined : RATIOS[index % RATIOS.length];
  const height = fill ? "100%" : undefined;
  if (url) return <img className="mlm-activity__image" src={url} alt="" loading={fill ? "eager" : "lazy"} style={{ aspectRatio, height }} />;
  return (
    <Box aria-hidden sx={{ width: "100%", aspectRatio, height, display: "flex", alignItems: "center", justifyContent: "center", bgcolor: "action.hover" }}>
      {createElement(ELEMENT_ICONS[activity.element], { color: "primary", sx: { fontSize: 40 } })}
    </Box>
  );
}
