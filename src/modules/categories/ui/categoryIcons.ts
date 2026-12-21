import type { SvgIconComponent } from "@mui/icons-material";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import DevicesOutlinedIcon from "@mui/icons-material/DevicesOutlined";
import DirectionsRunOutlinedIcon from "@mui/icons-material/DirectionsRunOutlined";
import ExploreOutlinedIcon from "@mui/icons-material/ExploreOutlined";
import FamilyRestroomOutlinedIcon from "@mui/icons-material/FamilyRestroomOutlined";
import FavoriteBorderOutlinedIcon from "@mui/icons-material/FavoriteBorderOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import HealthAndSafetyOutlinedIcon from "@mui/icons-material/HealthAndSafetyOutlined";
import SelfImprovementOutlinedIcon from "@mui/icons-material/SelfImprovementOutlined";
import TrendingUpOutlinedIcon from "@mui/icons-material/TrendingUpOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import VolunteerActivismOutlinedIcon from "@mui/icons-material/VolunteerActivismOutlined";
import WorkOutlineOutlinedIcon from "@mui/icons-material/WorkOutlineOutlined";
import PaletteOutlinedIcon from "@mui/icons-material/PaletteOutlined";
import MusicNoteOutlinedIcon from "@mui/icons-material/MusicNoteOutlined";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import CameraAltOutlinedIcon from "@mui/icons-material/CameraAltOutlined";
import RestaurantOutlinedIcon from "@mui/icons-material/RestaurantOutlined";
import YardOutlinedIcon from "@mui/icons-material/YardOutlined";
import PetsOutlinedIcon from "@mui/icons-material/PetsOutlined";
import FlightTakeoffOutlinedIcon from "@mui/icons-material/FlightTakeoffOutlined";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import SportsEsportsOutlinedIcon from "@mui/icons-material/SportsEsportsOutlined";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import LocalCafeOutlinedIcon from "@mui/icons-material/LocalCafeOutlined";
import TheaterComedyOutlinedIcon from "@mui/icons-material/TheaterComedyOutlined";
import HandymanOutlinedIcon from "@mui/icons-material/HandymanOutlined";
import LightbulbOutlinedIcon from "@mui/icons-material/LightbulbOutlined";
import StarBorderOutlinedIcon from "@mui/icons-material/StarBorderOutlined";
import type { LandingIcon } from "@modules/categories/domain/landingIcons";

/** El icono de cada categoría estándar, por su clave estable. Decorativo: el nombre siempre va escrito al lado. */
const CATEGORY_ICONS: Record<string, SvgIconComponent> = {
  economia: AccountBalanceWalletOutlinedIcon,
  vidaSocial: GroupsOutlinedIcon,
  pareja: FavoriteBorderOutlinedIcon,
  deporte: DirectionsRunOutlinedIcon,
  aventura: ExploreOutlinedIcon,
  espiritualidad: SelfImprovementOutlinedIcon,
  familia: FamilyRestroomOutlinedIcon,
  inversiones: TrendingUpOutlinedIcon,
  salud: HealthAndSafetyOutlinedIcon,
  tecnologia: DevicesOutlinedIcon,
  formacion: SchoolOutlinedIcon,
  voluntariado: VolunteerActivismOutlinedIcon,
  trabajo: WorkOutlineOutlinedIcon,
};

/** ADM-06: los que se pueden elegir para una categoría creada desde administración. */
export const LANDING_ICON_COMPONENTS: Record<LandingIcon, SvgIconComponent> = {
  palette: PaletteOutlinedIcon,
  music: MusicNoteOutlinedIcon,
  book: MenuBookOutlinedIcon,
  camera: CameraAltOutlinedIcon,
  food: RestaurantOutlinedIcon,
  garden: YardOutlinedIcon,
  pet: PetsOutlinedIcon,
  travel: FlightTakeoffOutlinedIcon,
  home: HomeOutlinedIcon,
  games: SportsEsportsOutlinedIcon,
  science: ScienceOutlinedIcon,
  coffee: LocalCafeOutlinedIcon,
  theater: TheaterComedyOutlinedIcon,
  craft: HandymanOutlinedIcon,
  idea: LightbulbOutlinedIcon,
  star: StarBorderOutlinedIcon,
};

/** El de una estándar o el elegido en administración para una creada (ADM-06); sin ninguno, uno genérico. */
export function categoryIcon(key: string | undefined, chosen?: LandingIcon): SvgIconComponent {
  return (key && CATEGORY_ICONS[key]) || (chosen && LANDING_ICON_COMPONENTS[chosen]) || CategoryOutlinedIcon;
}
