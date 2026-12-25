import { type ComponentType, type ReactNode, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Grow from "@mui/material/Grow";
import IconButton from "@mui/material/IconButton";
import Slider from "@mui/material/Slider";
import Typography from "@mui/material/Typography";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import PauseRoundedIcon from "@mui/icons-material/PauseRounded";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import { useTranslation } from "react-i18next";
import { pauseOtherAudio } from "../audio/pauseOtherAudio";
import { prefersReducedMotion } from "../motion";
import { PALETTE } from "../theme";
import { alpha } from "@mui/material/styles";

/** Borde de 2 px con el acento de la marca, en los botones redondos del reproductor. */
// eslint-disable-next-line react-refresh/only-export-components -- estilo que comparten los botones de empezar.
export const ROUND_BUTTON_SX = { color: "common.white", border: `2px solid ${PALETTE.countryBlue}`, flexShrink: 0, "&:hover": { bgcolor: alpha(PALETTE.countryBlue, 0.25) } };

interface AudioPlayerProps {
  source: string;
  /** Lo que hace el botón de reproducir, para lectores de pantalla. */
  playLabel: string;
  pauseLabel: string;
  closeLabel: string;
  /** Antes de pulsar: solo este botón. */
  StartButton: ComponentType<{ onPlay: () => void }>;
  /** Más botones dentro de la barra. */
  actions?: ReactNode;
  /** Debajo de la barra, cuando está abierta. */
  footer?: ReactNode;
}

/**
 * Un audio que nunca suena solo y que no se descarga hasta que se pulsa. Antes,
 * un botón; después, la barra, el tiempo y cerrar, sobre un fondo oscuro. Lo usan
 * la presentación de la portada y la canción de las páginas de categoría.
 */
export function AudioPlayer({ source, playLabel, pauseLabel, closeLabel, StartButton, actions, footer }: AudioPlayerProps) {
  const { t } = useTranslation();
  const audioRef = useRef<HTMLAudioElement>(null);
  // Qué audio está sonando: si cambia (otro idioma, otra canción), el de ahora ya no "suena".
  const [playingSource, setPlayingSource] = useState<string>();
  const playing = playingSource === source;
  // Abierto: tras pulsar, con la barra; cerrado, solo el botón (el estado inicial).
  const [open, setOpen] = useState(false);
  // Posición y duración, para la barra; la duración se sabe al empezar a cargar (no antes: no se descarga sola).
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState<number>();
  const growTimeout = prefersReducedMotion() ? 0 : 1000;

  function play() {
    const audio = audioRef.current;
    if (!audio) return;
    pauseOtherAudio(audio);
    // Un archivo que el navegador no sabe leer: se queda parado, sin error en la consola.
    void audio.play()?.catch(() => setPlayingSource(undefined));
    setPlayingSource(source);
    setOpen(true);
  }

  function toggle() {
    if (!playing) return play();
    audioRef.current?.pause();
    setPlayingSource(undefined);
  }

  /** Vuelve al estado inicial: se para, vuelve al principio y se recoge. */
  function close() {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setPlayingSource(undefined);
    setPosition(0);
    setOpen(false);
  }

  return (
    <>
      {/* Con `key`: si cambia el audio se monta otro, y el que sonaba se para. */}
      <audio
        key={source}
        ref={audioRef}
        src={source}
        preload="none"
        onEnded={() => setPlayingSource(undefined)}
        onPause={() => setPlayingSource(undefined)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)}
      />
      {open ? (
        // De pequeño a grande y de transparente a visible, en 1 segundo (sin animación si se pide menos movimiento).
        <Grow in timeout={growTimeout}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, width: { xs: "100%", sm: 400 }, maxWidth: "100%", px: 1 }}>
            <IconButton size="small" onClick={toggle} aria-label={playing ? pauseLabel : playLabel} sx={ROUND_BUTTON_SX}>
              {playing ? <PauseRoundedIcon fontSize="small" /> : <PlayArrowRoundedIcon fontSize="small" />}
            </IconButton>
            {/* Para ver por dónde va, y para ir adelante o atrás. */}
            <Slider
              size="small"
              min={0}
              max={duration ?? 0}
              step={1}
              value={position}
              disabled={duration === undefined}
              aria-label={t("landing.audio.posicion")}
              getAriaValueText={(value) => formatTime(value)}
              onChange={(_, value) => {
                const audio = audioRef.current;
                if (!audio) return;
                audio.currentTime = value as number;
                setPosition(value as number);
              }}
              sx={{ color: "common.white", flex: 1 }}
            />
            <Typography variant="caption" sx={{ color: "common.white", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
              {formatTime(position)} / {duration === undefined ? "–:––" : formatTime(duration)}
            </Typography>
            {actions}
            <IconButton size="small" onClick={close} aria-label={closeLabel} sx={{ color: "common.white", opacity: 0.85 }}>
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          </Box>
        </Grow>
      ) : (
        <StartButton onPlay={play} />
      )}
      {open && footer && (
        <Grow in timeout={growTimeout}>
          <Box>{footer}</Box>
        </Grow>
      )}
    </>
  );
}

/** "0:12": minutos y segundos. */
function formatTime(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}
