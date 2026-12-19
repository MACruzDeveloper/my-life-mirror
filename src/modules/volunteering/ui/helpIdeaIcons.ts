import type { SvgIconComponent } from "@mui/icons-material";
import BloodtypeOutlinedIcon from "@mui/icons-material/BloodtypeOutlined";
import CheckroomOutlinedIcon from "@mui/icons-material/CheckroomOutlined";
import CleaningServicesOutlinedIcon from "@mui/icons-material/CleaningServicesOutlined";
import CoffeeOutlinedIcon from "@mui/icons-material/CoffeeOutlined";
import ElderlyOutlinedIcon from "@mui/icons-material/ElderlyOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import HandymanOutlinedIcon from "@mui/icons-material/HandymanOutlined";
import HouseOutlinedIcon from "@mui/icons-material/HouseOutlined";
import LaptopOutlinedIcon from "@mui/icons-material/LaptopOutlined";
import LocalGroceryStoreOutlinedIcon from "@mui/icons-material/LocalGroceryStoreOutlined";
import LocalHospitalOutlinedIcon from "@mui/icons-material/LocalHospitalOutlined";
import MailOutlinedIcon from "@mui/icons-material/MailOutlined";
import ParkOutlinedIcon from "@mui/icons-material/ParkOutlined";
import PetsOutlinedIcon from "@mui/icons-material/PetsOutlined";
import RestaurantOutlinedIcon from "@mui/icons-material/RestaurantOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import ToysOutlinedIcon from "@mui/icons-material/ToysOutlined";
import TranslateOutlinedIcon from "@mui/icons-material/TranslateOutlined";
import VolunteerActivismOutlinedIcon from "@mui/icons-material/VolunteerActivismOutlined";

const HELP_IDEA_ICONS: Record<string, SvgIconComponent> = {
  bloodDonation: BloodtypeOutlinedIcon,
  foodBank: LocalGroceryStoreOutlinedIcon,
  shelterWalks: PetsOutlinedIcon,
  lettersToElderly: MailOutlinedIcon,
  toyDrive: ToysOutlinedIcon,
  warmClothes: CheckroomOutlinedIcon,
  lonelyNeighbour: CoffeeOutlinedIcon,
  januarySignUp: EventAvailableOutlinedIcon,
  soupKitchen: RestaurantOutlinedIcon,
  elderlyCompanion: ElderlyOutlinedIcon,
  hospitalVolunteer: LocalHospitalOutlinedIcon,
  tutoring: SchoolOutlinedIcon,
  languageClasses: TranslateOutlinedIcon,
  natureCleanup: CleaningServicesOutlinedIcon,
  treePlanting: ParkOutlinedIcon,
  fosterPet: HouseOutlinedIcon,
  onlineVolunteering: LaptopOutlinedIcon,
  skillsVolunteering: HandymanOutlinedIcon,
};

export function helpIdeaIcon(key: string): SvgIconComponent {
  return HELP_IDEA_ICONS[key] ?? VolunteerActivismOutlinedIcon;
}
