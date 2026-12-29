import { useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import PauseIcon from "@mui/icons-material/Pause";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import { useTranslation } from "react-i18next";
import { prefersReducedMotion } from "@shared/ui/motion";
import { PALETTE } from "@shared/ui/theme";
import type { CategoryMedia } from "../categoryMedia";
import { LAYOUT } from "@shared/ui/layout";

/** El tamaño del bloque: lo comparten el bloque y su hueco mientras carga. */
const BANNER_SX = { position: "relative", height: { xs: 420, md: 600 }, my: { xs: 3, md: 4 }, overflow: "hidden", bgcolor: "primary.main" } as const;

/**
 * El hueco del bloque mientras se sabe qué vídeo o imagen lleva (lo que cambió
 * administración llega de la API). Sin él, el bloque aparecía después y empujaba
 * todo lo de debajo: quien ya había bajado (o un enlace que lleva a un bloque,
 * `revealSection`) lo perdía de vista.
 */
export function MediaBannerPlaceholder() {
  return <Box aria-hidden sx={BANNER_SX} />;
}

/**
 * RF-49: un respiro a todo lo ancho, con una frase encima. El vídeo no se
 * descarga hasta llegar al bloque; se reproduce solo (sin sonido y en
 * bucle) al llegar a él y se para al salir. Con un botón para pausarlo siempre
 * a la vista, y sin arrancar solo si la persona pide menos movimiento.
 */
export function MediaBanner({ media, text }: { media: CategoryMedia; text?: string }) {
  const { t } = useTranslation();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  // Si la persona lo paró, no vuelve a arrancar solo al pasar otra vez por aquí.
  const stoppedByUser = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || typeof IntersectionObserver === "undefined" || prefersReducedMotion()) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) video.pause();
        // El navegador puede no dejarlo (ahorro de batería): queda la imagen, con su botón.
        else if (!stoppedByUser.current) video.play().catch(() => {});
      },
      { threshold: 0.35 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  function toggle() {
    const video = videoRef.current;
    if (!video) return;
    stoppedByUser.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  const fill = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" } as const;
  return (
    <Box sx={BANNER_SX}>
      {media.kind === "video" ? (
        <Box component="video" ref={videoRef} src={media.url} poster={media.poster} muted loop playsInline preload={media.poster ? "none" : "metadata"} aria-hidden tabIndex={-1} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} sx={fill} />
      ) : (
        <Box component="img" src={media.url} alt="" loading="lazy" sx={{ ...fill, objectPosition: media.position }} />
      )}
      {media.kind === "image" && media.aiGenerated && (
        <Typography variant="caption" sx={{ position: "absolute", top: 8, right: 16, zIndex: 1, color: "common.white", opacity: 0.85, textShadow: `0 0 4px ${PALETTE.midnight}, 0 1px 2px ${PALETTE.midnight}` }}>
          {t("landing.imagenIA")}
        </Typography>
      )}
      {/* Velo, más denso abajo: ahí va la frase. */}
      <Box aria-hidden sx={{ position: "absolute", inset: 0, pointerEvents: "none", background: `linear-gradient(180deg, ${alpha(PALETTE.midnight, 0.1)} 30%, ${alpha(PALETTE.midnight, 0.8)} 100%)` }} />
      <Box sx={{ position: "absolute", left: 0, right: 0, bottom: 0, maxWidth: LAYOUT.page, mx: "auto", px: 2, pb: { xs: 5, md: 8 }, display: "flex", alignItems: "center", gap: 2 }}>
        {media.kind === "video" && (
          <IconButton onClick={toggle} aria-label={t(playing ? "mediaCategoria.pausar" : "mediaCategoria.reproducir")} sx={{ color: "common.white", border: 1, borderColor: "common.white", "&:hover": { bgcolor: alpha(PALETTE.midnight, 0.5) } }}>
            {playing ? <PauseIcon /> : <PlayArrowIcon />}
          </IconButton>
        )}
        {/* En móvil no se lee bien sobre el vídeo (no llega a 4,5:1 en casi ninguno): solo la imagen, con su botón. */}
        <Typography variant="h2" component="p" sx={{ display: { xs: "none", sm: "block" }, color: "common.white", fontWeight: "fontWeightRegular", maxWidth: { md: "50%" }, pr: { sm: 7, md: 0 } }}>
          {text}
        </Typography>
      </Box>
    </Box>
  );
}
