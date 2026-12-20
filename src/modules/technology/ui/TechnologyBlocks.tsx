import { Link as RouterLink } from "react-router";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import DevicesOutlinedIcon from "@mui/icons-material/DevicesOutlined";
import HelpOutlineIcon from "@mui/icons-material/HelpOutlineOutlined";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import PrecisionManufacturingOutlinedIcon from "@mui/icons-material/PrecisionManufacturingOutlined";
import { useTranslation } from "react-i18next";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { MapsLink } from "@modules/categories/ui/landing/InfoCards";
import { TECHNOLOGY_CONTENT, technologyLink } from "@modules/technology/domain/technologyContent";

/** Una tarjeta con una franja de acento arriba, como las de "Lo que nunca le das a una IA". */
const CARD_SX = { p: { xs: 2, md: 2.5 }, display: "flex", flexDirection: "column", gap: 1.5, bgcolor: "background.paper", border: 1, borderColor: "divider", borderTop: 3, borderTopColor: "secondary.main" } as const;

/** Una lista con un icono delante de cada punto. */
function IconList({ items, icon: Icon }: { items: string[]; icon: typeof CheckCircleOutlineIcon }) {
  return (
    <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 1 }}>
      {items.map((item) => (
        <Typography key={item} component="li" variant="body2" sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
          <Icon fontSize="small" color="secondary" sx={{ mt: 0.125 }} aria-hidden />
          {item}
        </Typography>
      ))}
    </Box>
  );
}

/** Un sitio de fuera, en otra pestaña. */
function ExternalLink({ url, label }: { url: string; label: string }) {
  return (
    <Link href={url} target="_blank" rel="noopener noreferrer" variant="body2" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
      {label}
      <OpenInNewIcon sx={{ fontSize: 16 }} aria-hidden />
    </Link>
  );
}

/**
 * RF-49 (Tecnología, fase 2): "Tu móvil y tu ordenador". Tres tarjetas
 * prácticas (que te sirva, que esté seguro, que esté en orden), con el 017 de
 * INCIBE. La informática como estudio va en Formación.
 */
export function ScreensSection() {
  const { t } = useTranslation();
  return (
    <LandingSection icon={DevicesOutlinedIcon} title={t("tecnologia.pantallas.titulo")} intro={t("tecnologia.pantallas.intro")}>
      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, gap: 2 }}>
        {TECHNOLOGY_CONTENT.screens.map(({ key, tips, links }) => (
          <Box component="li" key={key} sx={CARD_SX}>
            <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 600 }}>
              {t(`tecnologia.pantallas.tarjetas.${key}.titulo`)}
            </Typography>
            <IconList icon={CheckCircleOutlineIcon} items={tips.map((tip) => t(`tecnologia.pantallas.tarjetas.${key}.consejos.${tip}`))} />
            {(links ?? []).map((linkKey) => {
              const link = technologyLink(linkKey);
              return link && <ExternalLink key={linkKey} url={link.url} label={t(`tecnologia.pantallas.enlaces.${linkKey}`)} />;
            })}
          </Box>
        ))}
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        {t("tecnologia.pantallas.mayores")}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        <Link component={RouterLink} to="/categorias/formacion">
          {t("tecnologia.pantallas.programar")}
        </Link>
      </Typography>
    </LandingSection>
  );
}

/** RF-49 (Tecnología, fase 2): "Tu casa conectada". Lo que suele merecer la pena y lo que conviene pensarse, sin marcas. */
export function SmartHomeSection() {
  const { t } = useTranslation();
  const { worthIt, thinkFirst } = TECHNOLOGY_CONTENT.smartHome;
  return (
    <LandingSection icon={HomeOutlinedIcon} title={t("tecnologia.casa.titulo")} intro={t("tecnologia.casa.intro")}>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2 }}>
        <Box sx={CARD_SX}>
          <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 600 }}>
            {t("tecnologia.casa.worthItTitulo")}
          </Typography>
          <IconList icon={CheckCircleOutlineIcon} items={worthIt.map((item) => t(`tecnologia.casa.worthIt.${item}`))} />
        </Box>
        <Box sx={CARD_SX}>
          <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 600 }}>
            {t("tecnologia.casa.thinkFirstTitulo")}
          </Typography>
          <IconList icon={HelpOutlineIcon} items={thinkFirst.map((item) => t(`tecnologia.casa.thinkFirst.${item}`))} />
        </Box>
      </Box>
      <Typography variant="body2" sx={{ mt: 2 }}>
        <Link component={RouterLink} to="/categorias/voluntariado">
          {t("tecnologia.casa.huella")}
        </Link>
      </Typography>
    </LandingSection>
  );
}

/** RF-49 (Tecnología, fase 2): "Robots y lo que viene". Los que ya hay alrededor y cómo empezar, con búsquedas en Maps. */
export function RoboticsSection() {
  const { t } = useTranslation();
  const { today, start } = TECHNOLOGY_CONTENT.robots;
  return (
    <LandingSection icon={PrecisionManufacturingOutlinedIcon} title={t("tecnologia.robots.titulo")} intro={t("tecnologia.robots.intro")}>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2 }}>
        <Box sx={CARD_SX}>
          <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 600 }}>
            {t("tecnologia.robots.todayTitulo")}
          </Typography>
          <IconList icon={CheckCircleOutlineIcon} items={today.map((item) => t(`tecnologia.robots.today.${item}`))} />
        </Box>
        <Box sx={CARD_SX}>
          <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 600 }}>
            {t("tecnologia.robots.startTitulo")}
          </Typography>
          <IconList icon={CheckCircleOutlineIcon} items={start.map((item) => t(`tecnologia.robots.start.${item}`))} />
          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
            <MapsLink query={t("tecnologia.robots.consultaClub")} label={t("tecnologia.robots.buscarClub")} />
            <MapsLink query={t("tecnologia.robots.consultaMaker")} label={t("tecnologia.robots.buscarMaker")} />
          </Box>
        </Box>
      </Box>
    </LandingSection>
  );
}
