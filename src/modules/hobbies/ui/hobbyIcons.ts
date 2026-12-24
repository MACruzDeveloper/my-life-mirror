import type { SvgIconComponent } from "@mui/icons-material";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import CasinoOutlinedIcon from "@mui/icons-material/CasinoOutlined";
import AutoStoriesOutlinedIcon from "@mui/icons-material/AutoStoriesOutlined";
import GridOnOutlinedIcon from "@mui/icons-material/GridOnOutlined";
import SportsEsportsOutlinedIcon from "@mui/icons-material/SportsEsportsOutlined";
import ExtensionOutlinedIcon from "@mui/icons-material/ExtensionOutlined";
import SoupKitchenOutlinedIcon from "@mui/icons-material/SoupKitchenOutlined";
import ContentCutOutlinedIcon from "@mui/icons-material/ContentCutOutlined";
import PaletteOutlinedIcon from "@mui/icons-material/PaletteOutlined";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import CollectionsOutlinedIcon from "@mui/icons-material/CollectionsOutlined";
import PhotoCameraOutlinedIcon from "@mui/icons-material/PhotoCameraOutlined";
import MovieOutlinedIcon from "@mui/icons-material/MovieOutlined";
import TheaterComedyOutlinedIcon from "@mui/icons-material/TheaterComedyOutlined";
import MusicNoteOutlinedIcon from "@mui/icons-material/MusicNoteOutlined";
import MuseumOutlinedIcon from "@mui/icons-material/MuseumOutlined";
import TourOutlinedIcon from "@mui/icons-material/TourOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import YardOutlinedIcon from "@mui/icons-material/YardOutlined";
import EmojiNatureOutlinedIcon from "@mui/icons-material/EmojiNatureOutlined";
import RecordVoiceOverOutlinedIcon from "@mui/icons-material/RecordVoiceOverOutlined";
import TheatersOutlinedIcon from "@mui/icons-material/TheatersOutlined";
import QuizOutlinedIcon from "@mui/icons-material/QuizOutlined";
import MicOutlinedIcon from "@mui/icons-material/MicOutlined";
import InterestsOutlinedIcon from "@mui/icons-material/InterestsOutlined";

/** Un icono por afición (hasta que haya láminas, como en Aventura). Si falta uno, el genérico. */
const HOBBY_ICONS: Record<string, SvgIconComponent> = {
  reading: MenuBookOutlinedIcon,
  boardGames: CasinoOutlinedIcon,
  rolePlaying: AutoStoriesOutlinedIcon,
  chess: GridOnOutlinedIcon,
  videoGames: SportsEsportsOutlinedIcon,
  puzzles: ExtensionOutlinedIcon,
  cooking: SoupKitchenOutlinedIcon,
  crafts: ContentCutOutlinedIcon,
  painting: PaletteOutlinedIcon,
  writing: EditNoteOutlinedIcon,
  collecting: CollectionsOutlinedIcon,
  photography: PhotoCameraOutlinedIcon,
  cinema: MovieOutlinedIcon,
  theatre: TheaterComedyOutlinedIcon,
  concerts: MusicNoteOutlinedIcon,
  museums: MuseumOutlinedIcon,
  culturalWalks: TourOutlinedIcon,
  fleaMarkets: StorefrontOutlinedIcon,
  gardening: YardOutlinedIcon,
  birdwatching: EmojiNatureOutlinedIcon,
  choir: RecordVoiceOverOutlinedIcon,
  amateurTheatre: TheatersOutlinedIcon,
  quizNights: QuizOutlinedIcon,
  karaoke: MicOutlinedIcon,
};

export function hobbyIcon(key: string): SvgIconComponent {
  return HOBBY_ICONS[key] ?? InterestsOutlinedIcon;
}
