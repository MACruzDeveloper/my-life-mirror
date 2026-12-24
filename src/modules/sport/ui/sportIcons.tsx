import { createElement } from "react";
import type { SvgIconComponent } from "@mui/icons-material";
import DirectionsBikeIcon from "@mui/icons-material/DirectionsBike";
import DirectionsRunIcon from "@mui/icons-material/DirectionsRun";
import DirectionsWalkIcon from "@mui/icons-material/DirectionsWalk";
import DownhillSkiingIcon from "@mui/icons-material/DownhillSkiing";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
import HikingIcon from "@mui/icons-material/Hiking";
import KayakingIcon from "@mui/icons-material/Kayaking";
import LandscapeIcon from "@mui/icons-material/Landscape";
import MusicNoteIcon from "@mui/icons-material/MusicNote";
import NordicWalkingIcon from "@mui/icons-material/NordicWalking";
import PoolIcon from "@mui/icons-material/Pool";
import RowingIcon from "@mui/icons-material/Rowing";
import SelfImprovementIcon from "@mui/icons-material/SelfImprovement";
import SkateboardingIcon from "@mui/icons-material/Skateboarding";
import SportsIcon from "@mui/icons-material/Sports";
import SportsBasketballIcon from "@mui/icons-material/SportsBasketball";
import SportsGolfIcon from "@mui/icons-material/SportsGolf";
import SportsHandballIcon from "@mui/icons-material/SportsHandball";
import SportsMartialArtsIcon from "@mui/icons-material/SportsMartialArts";
import SportsMmaIcon from "@mui/icons-material/SportsMma";
import SportsRugbyIcon from "@mui/icons-material/SportsRugby";
import SportsSoccerIcon from "@mui/icons-material/SportsSoccer";
import SportsTennisIcon from "@mui/icons-material/SportsTennis";
import SportsVolleyballIcon from "@mui/icons-material/SportsVolleyball";
import SurfingIcon from "@mui/icons-material/Surfing";

/** El icono de cada deporte del catálogo; uno genérico si falta. */
const ICONS: Record<string, SvgIconComponent> = {
  swimming: PoolIcon,
  aquagym: PoolIcon,
  walking: DirectionsWalkIcon,
  nordicWalking: NordicWalkingIcon,
  hiking: HikingIcon,
  yoga: SelfImprovementIcon,
  pilates: SelfImprovementIcon,
  taiChi: SelfImprovementIcon,
  cycling: DirectionsBikeIcon,
  indoorCycling: DirectionsBikeIcon,
  tableTennis: SportsTennisIcon,
  golf: SportsGolfIcon,
  rowing: RowingIcon,
  kayaking: KayakingIcon,
  paddleSurf: SurfingIcon,
  dance: MusicNoteIcon,
  strength: FitnessCenterIcon,
  functionalTraining: FitnessCenterIcon,
  tennis: SportsTennisIcon,
  padel: SportsTennisIcon,
  badminton: SportsTennisIcon,
  volleyball: SportsVolleyballIcon,
  skating: SkateboardingIcon,
  climbing: LandscapeIcon,
  surfing: SurfingIcon,
  skiing: DownhillSkiingIcon,
  martialArts: SportsMartialArtsIcon,
  boxing: SportsMmaIcon,
  running: DirectionsRunIcon,
  hiit: FitnessCenterIcon,
  football: SportsSoccerIcon,
  basketball: SportsBasketballIcon,
  handball: SportsHandballIcon,
  rugby: SportsRugbyIcon,
};

export function SportIcon({ sportKey }: { sportKey: string }) {
  return createElement(ICONS[sportKey] ?? SportsIcon, { color: "primary", "aria-hidden": true });
}
