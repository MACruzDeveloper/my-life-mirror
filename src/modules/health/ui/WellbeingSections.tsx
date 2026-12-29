import { useEffect, useRef, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import AccessibilityNewOutlinedIcon from "@mui/icons-material/AccessibilityNewOutlined";
import AirOutlinedIcon from "@mui/icons-material/AirOutlined";
import ForestOutlinedIcon from "@mui/icons-material/ForestOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import SpaOutlinedIcon from "@mui/icons-material/SpaOutlined";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router";
import { LandingSection } from "@modules/categories/ui/landing/LandingSection";
import { BreathingCircle } from "@modules/categories/ui/landing/BreathingCircle";
import { InfoCard, InfoCardList } from "@modules/categories/ui/landing/InfoCards";
import { HEALTH_CONTENT, healthLink } from "@modules/health/domain/healthContent";
import { BREATHE_IMAGE } from "@modules/categories/ui/categoryMedia";
import { PALETTE } from "@shared/ui/theme";
import { NewTabNotice } from "@shared/ui/components/NewTabNotice";

/** Los enlaces de fuera de una tarjeta, en otra pestaña. */
function SourceLinks({ keys }: { keys: readonly string[] }) {
  const { t } = useTranslation();
  return (
    <>
      {keys.map(healthLink).map((link) => (
        <Link key={link.key} href={link.url} target="_blank" rel="noopener noreferrer" variant="body2" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, alignSelf: "flex-start" }}>
          {t(`salud.enlaces.${link.key}`)}
          <OpenInNewIcon fontSize="inherit" aria-hidden />
          <NewTabNotice />
        </Link>
      ))}
    </>
  );
}

/** RF-49 (Salud, fase 2): «La naturaleza es salud», con el paso a Aventura para encontrar dónde ir. */
export function NatureSection() {
  const { t } = useTranslation();
  return (
    <LandingSection icon={ForestOutlinedIcon} title={t("salud.naturaleza.titulo")} intro={t("salud.naturaleza.intro")}>
      <InfoCardList>
        {HEALTH_CONTENT.nature.map(({ key, links = [] }) => (
          <InfoCard key={key} title={t(`salud.naturaleza.lista.${key}.titulo`)} footer={links.length > 0 ? <SourceLinks keys={links} /> : undefined}>
            {t(`salud.naturaleza.lista.${key}.texto`)}
          </InfoCard>
        ))}
      </InfoCardList>
      <Typography variant="body2" sx={{ mt: 2 }}>
        {t("salud.naturaleza.aventura")}{" "}
        <Link component={RouterLink} to="/categorias/aventura" color="secondary">
          {t("salud.naturaleza.irAventura")}
        </Link>
      </Typography>
    </LandingSection>
  );
}

const BREATHE_MINUTES = [1, 2, 3] as const;
type Phase = "idle" | "running" | "done";

/**
 * RF-49 (Salud, fase 2): «Respira». Unos minutos con el círculo de «Medita
 * ahora» (4 s coger aire, 6 s soltarlo), sin música ni campana. No se guarda nada.
 */
export function BreatheSection() {
  const { t } = useTranslation();
  const [minutes, setMinutes] = useState<number>(1);
  const [phase, setPhase] = useState<Phase>("idle");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const endsAt = useRef(0);

  useEffect(() => {
    if (phase !== "running") return;
    const timer = setInterval(() => {
      const left = Math.ceil((endsAt.current - Date.now()) / 1000);
      setSecondsLeft(Math.max(0, left));
      if (left <= 0) setPhase("done");
    }, 250);
    return () => clearInterval(timer);
  }, [phase]);

  function start() {
    endsAt.current = Date.now() + minutes * 60_000;
    setSecondsLeft(minutes * 60);
    setPhase("running");
  }

  return (
    <LandingSection icon={AirOutlinedIcon} title={t("salud.respira.titulo")} intro={t("salud.respira.intro")}>
      <Box sx={{ position: "relative", overflow: "hidden", minHeight: 340, p: 3, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2.5, textAlign: "center", color: "common.white", bgcolor: PALETTE.midnight, "& > :not([data-backdrop])": { position: "relative" } }}>
        {/* Como en «Medita ahora»: la foto de fondo y un velo oscuro, más denso en el centro, donde van el texto y el círculo. */}
        <Box data-backdrop component="img" src={BREATHE_IMAGE.url} srcSet={BREATHE_IMAGE.srcSet} sizes="100vw" alt="" loading="lazy" sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        <Box data-backdrop aria-hidden sx={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 50%, ${alpha(PALETTE.midnight, 0.72)} 0%, ${alpha(PALETTE.midnight, 0.6)} 100%)` }} />
        {phase === "idle" && (
          <>
            <ToggleButtonGroup
              exclusive
              value={minutes}
              onChange={(_, next: number | null) => next && setMinutes(next)}
              aria-label={t("salud.respira.cuanto")}
              sx={{
                "& .MuiToggleButton-root": { color: "common.white", bgcolor: "transparent", borderColor: alpha("#fff", 0.5), px: 2.5 },
                "& .MuiToggleButton-root.Mui-selected": { color: PALETTE.midnight, bgcolor: "common.white", "&:hover": { bgcolor: "common.white" } },
              }}
            >
              {BREATHE_MINUTES.map((option) => (
                <ToggleButton key={option} value={option}>
                  {t("meditar.minutos", { minutos: option })}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            <Button variant="contained" color="secondary" size="large" onClick={start}>
              {t("salud.respira.empezar")}
            </Button>
          </>
        )}
        {phase === "running" && (
          <>
            <BreathingCircle paused={false}>
              <Typography role="timer" variant="stat" aria-label={t("meditar.queda")} sx={{ position: "relative", fontWeight: "fontWeightRegular" }}>
                {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, "0")}
              </Typography>
            </BreathingCircle>
            <Typography variant="body2">{t("meditar.respira")}</Typography>
            <Button color="inherit" onClick={() => setPhase("idle")}>
              {t("meditar.dejarlo")}
            </Button>
          </>
        )}
        {phase === "done" && (
          <>
            <Typography role="status" variant="h3" component="p">
              {t("salud.respira.terminado")}
            </Typography>
            <Button color="inherit" onClick={() => setPhase("idle")}>
              {t("meditar.otraVez")}
            </Button>
          </>
        )}
      </Box>
    </LandingSection>
  );
}

/**
 * RF-49 (Salud, fase 2): otras terapias con evidencia, solo como información y
 * siempre como complemento. Criterio: lo que dicen el NCCIH y las revisiones
 * Cochrane; fuera, las pseudoterapias (homeopatía, reiki, bioneuroemoción…).
 */
export function TherapiesSection() {
  const { t } = useTranslation();
  return (
    <LandingSection icon={SpaOutlinedIcon} title={t("salud.terapias.titulo")} intro={t("salud.terapias.intro")}>
      <InfoCardList>
        {HEALTH_CONTENT.therapies.map(({ key, links = [] }) => (
          <InfoCard key={key} title={t(`salud.terapias.lista.${key}.titulo`)} footer={<SourceLinks keys={links} />}>
            {t(`salud.terapias.lista.${key}.texto`)}
          </InfoCard>
        ))}
      </InfoCardList>
      <Alert severity="warning" sx={{ mt: 2 }}>
        {t("salud.terapias.pseudo")}{" "}
        <Link href={healthLink("conprueba").url} target="_blank" rel="noopener noreferrer" color="inherit">
          {t("salud.enlaces.conprueba")}
          <NewTabNotice />
        </Link>
      </Alert>
    </LandingSection>
  );
}

/** RF-49 (Salud, fase 2): «Salud a tu manera». Para todo el mundo, sin preguntar por discapacidad, enfermedades ni creencias. */
export function ForEveryoneSection() {
  const { t } = useTranslation();
  return (
    <LandingSection icon={AccessibilityNewOutlinedIcon} title={t("salud.aTuManera.titulo")} intro={t("salud.aTuManera.intro")}>
      <InfoCardList>
        {HEALTH_CONTENT.forEveryone.map((key) => (
          <InfoCard key={key} title={t(`salud.aTuManera.lista.${key}.titulo`)}>
            {t(`salud.aTuManera.lista.${key}.texto`)}
          </InfoCard>
        ))}
      </InfoCardList>
    </LandingSection>
  );
}
