import type { SvgIconComponent } from "@mui/icons-material";
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import AttractionsOutlinedIcon from "@mui/icons-material/AttractionsOutlined";
import CottageOutlinedIcon from "@mui/icons-material/CottageOutlined";
import DeckOutlinedIcon from "@mui/icons-material/DeckOutlined";
import ElderlyOutlinedIcon from "@mui/icons-material/ElderlyOutlined";
import FamilyRestroomOutlinedIcon from "@mui/icons-material/FamilyRestroomOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import LiveTvOutlinedIcon from "@mui/icons-material/LiveTvOutlined";
import LuggageOutlinedIcon from "@mui/icons-material/LuggageOutlined";
import OutdoorGrillOutlinedIcon from "@mui/icons-material/OutdoorGrillOutlined";
import PetsOutlinedIcon from "@mui/icons-material/PetsOutlined";
import PhotoLibraryOutlinedIcon from "@mui/icons-material/PhotoLibraryOutlined";
import RestaurantOutlinedIcon from "@mui/icons-material/RestaurantOutlined";
import SpaOutlinedIcon from "@mui/icons-material/SpaOutlined";
import ToysOutlinedIcon from "@mui/icons-material/ToysOutlined";
import VideoCallOutlinedIcon from "@mui/icons-material/VideoCallOutlined";

const FAMILY_PLAN_ICONS: Record<string, SvgIconComponent> = {
  barbecue: OutdoorGrillOutlinedIcon,
  ruralHouse: CottageOutlinedIcon,
  familyTrip: LuggageOutlinedIcon,
  grandparentsVisit: ElderlyOutlinedIcon,
  picnic: DeckOutlinedIcon,
  familyAlbum: PhotoLibraryOutlinedIcon,
  familyTree: AccountTreeOutlinedIcon,
  videoCall: VideoCallOutlinedIcon,
  sameSeries: LiveTvOutlinedIcon,
  playground: ToysOutlinedIcon,
  themePark: AttractionsOutlinedIcon,
  zooAquarium: PetsOutlinedIcon,
  dinnerOut: RestaurantOutlinedIcon,
  spa: SpaOutlinedIcon,
  siblingsDay: GroupsOutlinedIcon,
};

export function familyPlanIcon(key: string): SvgIconComponent {
  return FAMILY_PLAN_ICONS[key] ?? FamilyRestroomOutlinedIcon;
}
