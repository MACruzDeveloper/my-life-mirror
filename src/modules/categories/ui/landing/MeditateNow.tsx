import { useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import { alpha, keyframes } from "@mui/material/styles";
import SelfImprovementIcon from "@mui/icons-material/SelfImprovement";
import { useTranslation } from "react-i18next";
import { useFavoriteActions, useFavorites } from "@modules/agenda/ui/favoriteQueries";
import { dayFromToday } from "@modules/recommendations/ui/planDates";
import { type Bell, createBell } from "@shared/ui/audio/bell";
import { pauseOtherAudio } from "@shared/ui/audio/pauseOtherAudio";
import { PALETTE } from "@shared/ui/theme";
import { MEDITATION_IMAGE, MEDITATION_MUSIC } from "../categoryMedia";
import { LandingSection } from "./LandingSection";

const DURATIONS = [3, 5, 10, 20] as const;
type Phase = "idle" | "running" | "paused" | "done";

/** Crece 4 segundos y baja 6: soltar el aire más despacio de lo que entra. */
const breathe = keyframes({ "0%, 100%": { transform: "scale(0.72)" }, "40%": { transform: "scale(1)" } });

interface MeditateNowProps {
  categoryKey: string;
  /** Si se puede apuntar en "Tus momentos de calma" (en una categoría sensible, solo activa). */
  canSave: boolean;
}

/**
 * RF-49 (Espiritualidad): un rato para meditar. Un toque de campana al empezar y
 * otro al terminar, con música o en silencio, y un círculo para acompasar la
 * respiración. Todo pasa en el navegador: no se guarda nada si la persona no lo apunta.
 */
export function MeditateNow({ categoryKey, canSave }: MeditateNowProps) {
  const { t } = useTranslation();
  const audioRef = useRef<HTMLAudioElement>(null);
  const bellRef = useRef<Bell>(undefined);
  const [minutes, setMinutes] = useState<number>(5);
  const [withMusic, setWithMusic] = useState(true);
  const [phase, setPhase] = useState<Phase>("idle");
  const [secondsLeft, setSecondsLeft] = useState(0);
  // La hora a la que acaba, y no una cuenta de segundos: en segundo plano el navegador retrasa los temporizadores.
  const endsAt = useRef(0);

  useEffect(() => {
    if (phase !== "running") return;
    const timer = setInterval(() => {
      const left = Math.ceil((endsAt.current - Date.now()) / 1000);
      setSecondsLeft(Math.max(0, left));
      if (left > 0) return;
      audioRef.current?.pause();
      bellRef.current?.ring();
      setPhase("done");
    }, 250);
    return () => clearInterval(timer);
  }, [phase]);

  // La pantalla, encendida mientras dura: si se apaga, el móvil puede parar el tiempo y la campana.
  useEffect(() => {
    if (phase !== "running" || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | undefined;
    let finished = false;
    navigator.wakeLock
      .request("screen")
      .then((granted) => {
        lock = granted;
        if (finished) void granted.release();
      })
      // Con poca batería puede negarse: no pasa nada.
      .catch(() => {});
    return () => {
      finished = true;
      void lock?.release();
    };
  }, [phase]);

  useEffect(() => () => bellRef.current?.close(), []);

  function run(seconds: number) {
    endsAt.current = Date.now() + seconds * 1000;
    setSecondsLeft(seconds);
    setPhase("running");
    pauseOtherAudio(audioRef.current);
    if (withMusic) void audioRef.current?.play()?.catch(() => {});
  }

  function start() {
    bellRef.current ??= createBell();
    bellRef.current.ring();
    if (audioRef.current) audioRef.current.currentTime = 0;
    run(minutes * 60);
  }

  function pause() {
    audioRef.current?.pause();
    setPhase("paused");
  }

  function stop() {
    audioRef.current?.pause();
    setPhase("idle");
  }

  const active = phase === "running" || phase === "paused";
  return (
    <LandingSection icon={SelfImprovementIcon} title={t("meditar.titulo")} intro={t("meditar.intro")}>
      <audio ref={audioRef} src={MEDITATION_MUSIC} preload="none" loop />
      <Box sx={{ position: "relative", overflow: "hidden", minHeight: { xs: 420, md: 480 }, boxSizing: "border-box", p: 3, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2.5, textAlign: "center", color: "common.white", bgcolor: PALETTE.midnight, "& > :not([data-backdrop])": { position: "relative" } }}>
        {/* La imagen, de fondo, con un velo oscuro como el de la portada: encima van texto y botones blancos. */}
        <Box data-backdrop component="img" src={MEDITATION_IMAGE} alt="" loading="lazy" sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        <Box data-backdrop aria-hidden sx={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 50%, ${alpha(PALETTE.midnight, 0.5)} 0%, ${alpha(PALETTE.midnight, 0.72)} 100%)` }} />
        <Typography data-backdrop variant="caption" sx={{ position: "absolute", top: 8, right: 16, opacity: 0.85 }}>
          {t("landing.imagenIA")}
        </Typography>
        {phase === "idle" && (
          <>
            <ToggleButtonGroup
              exclusive
              value={minutes}
              onChange={(_, next: number | null) => next && setMinutes(next)}
              aria-label={t("meditar.cuanto")}
              sx={{ "& .MuiToggleButton-root": { color: "common.white", borderColor: alpha("#fff", 0.5), textTransform: "none", px: { xs: 1.75, sm: 2.5 } }, "& .MuiToggleButton-root.Mui-selected": { color: PALETTE.midnight, bgcolor: "common.white", "&:hover": { bgcolor: "common.white" } } }}
            >
              {DURATIONS.map((option) => (
                <ToggleButton key={option} value={option}>
                  {t("meditar.minutos", { minutos: option })}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            <FormControlLabel control={<Switch checked={withMusic} onChange={(_, checked) => setWithMusic(checked)} color="default" />} label={t("meditar.conMusica")} />
            <Button variant="contained" color="secondary" size="large" onClick={start}>
              {t("meditar.empezar")}
            </Button>
          </>
        )}
        {active && (
          <>
            <Box sx={{ position: "relative", width: 200, height: 200, display: "grid", placeItems: "center" }}>
              <Box aria-hidden sx={{ position: "absolute", inset: 0, borderRadius: "50%", border: `2px solid ${PALETTE.countryBlue}`, bgcolor: alpha(PALETTE.midnight, 0.35), animation: `${breathe} 10s ease-in-out infinite`, animationPlayState: phase === "paused" ? "paused" : "running", "@media (prefers-reduced-motion: reduce)": { animation: "none" } }} />
              <Typography role="timer" aria-label={t("meditar.queda")} sx={{ position: "relative", fontSize: "2.25rem", fontVariantNumeric: "tabular-nums" }}>
                {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, "0")}
              </Typography>
            </Box>
            <Typography variant="body2">{t("meditar.respira")}</Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              <Button variant="outlined" color="inherit" onClick={phase === "running" ? pause : () => run(secondsLeft)}>
                {t(phase === "running" ? "meditar.pausar" : "meditar.seguir")}
              </Button>
              <Button color="inherit" onClick={stop}>
                {t("meditar.dejarlo")}
              </Button>
            </Box>
          </>
        )}
        {phase === "done" && (
          <>
            <Typography role="status" sx={{ fontSize: "1.25rem" }}>
              {t("meditar.terminado", { minutos: minutes })}
            </Typography>
            {canSave && <SaveMoment categoryKey={categoryKey} />}
            <Button color="inherit" onClick={stop}>
              {t("meditar.otraVez")}
            </Button>
          </>
        )}
      </Box>
    </LandingSection>
  );
}

/** Apuntar la meditación como hecha hoy; si no estaba entre los momentos de calma, se añade. */
function SaveMoment({ categoryKey }: { categoryKey: string }) {
  const { t } = useTranslation();
  const favorites = useFavorites();
  const { addFavorite, setLastMet } = useFavoriteActions();
  const [state, setState] = useState<"ready" | "saving" | "saved" | "failed">("ready");

  async function save() {
    setState("saving");
    const name = t("momentosCalma.opciones.meditation");
    const existing = (Array.isArray(favorites.data) ? favorites.data : []).find((favorite) => favorite.kind === "practice" && favorite.categoryKey === categoryKey && favorite.name.toLowerCase() === name.toLowerCase());
    const practice = existing ?? (await addFavorite({ categoryKey, kind: "practice", name }));
    const saved = practice && (await setLastMet(practice.id, dayFromToday(0)));
    setState(saved ? "saved" : "failed");
  }

  if (state === "saved") return <Typography role="status">{t("meditar.apuntado")}</Typography>;
  return (
    <>
      <Button variant="contained" color="secondary" onClick={() => void save()} disabled={state === "saving" || favorites.isPending}>
        {t("meditar.apuntar")}
      </Button>
      {state === "failed" && <Typography role="alert">{t("contactos.error")}</Typography>}
    </>
  );
}
