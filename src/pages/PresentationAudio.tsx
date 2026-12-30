import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import { useTranslation } from "react-i18next";
import { AudioPlayer, ROUND_BUTTON_SX } from "@shared/ui/components/AudioPlayer";
import presentationEs from "../assets/audio/presentacion-es.mp3";
import presentationEn from "../assets/audio/presentacion-en.mp3";

/** Un audio por idioma de la interfaz (español por defecto). */
const AUDIO: Record<string, string> = { es: presentationEs, en: presentationEn };

/**
 * La presentación de la app en audio, en la portada: voz generada con IA
 * (ElevenLabs) a partir de un texto fijo, sin ningún dato de nadie. Antes de
 * pulsar, solo el botón; al empezar aparecen la barra, el aviso de voz generada
 * con IA y la transcripción.
 */
export function PresentationAudio() {
  const { t, i18n } = useTranslation();
  const [transcriptOpen, setTranscriptOpen] = useState(false);

  return (
    <Box sx={{ mb: 1.25, display: "flex", flexDirection: "column", alignItems: "center", gap: 0.5 }}>
      <AudioPlayer
        source={AUDIO[i18n.language] ?? AUDIO.es}
        playLabel={t("landing.audio.escuchar")}
        pauseLabel={t("landing.audio.pausar")}
        closeLabel={t("landing.audio.cerrar")}
        StartButton={StartButton}
        footer={
          <Typography variant="caption" sx={{ color: "common.white", opacity: 0.85 }}>
            {t("landing.audio.vozIa")} ·{" "}
            <Link component="button" type="button" onClick={() => setTranscriptOpen(true)} sx={{ color: "inherit", verticalAlign: "baseline", fontSize: "inherit" }}>
              {t("landing.audio.transcripcion")}
            </Link>
          </Typography>
        }
      />
      <Dialog open={transcriptOpen} onClose={() => setTranscriptOpen(false)} aria-labelledby="transcripcion-titulo">
        <DialogTitle id="transcripcion-titulo">{t("landing.audio.transcripcionTitulo")}</DialogTitle>
        <DialogContent>
          {(t("landing.audio.texto", { returnObjects: true }) as string[]).map((paragraph) => (
            <Typography key={paragraph} variant="body2" sx={{ mb: 1.5 }}>
              {paragraph}
            </Typography>
          ))}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTranscriptOpen(false)}>{t("comun.cerrar")}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

/** Un solo botón, el icono y el texto, centrado (la imagen se ve más). */
function StartButton({ onPlay }: { onPlay: () => void }) {
  const { t } = useTranslation();
  return (
    // Crece al pasar el ratón, como los botones sobre la imagen (skin.css, `.mlm-hover-grow`).
    <ButtonBase onClick={onPlay} className="mlm-hover-grow" sx={{ display: "inline-flex", alignItems: "center", gap: 1.25, px: 1, py: 0.5, borderRadius: "999px", color: "common.white", "&:hover .mlm-play, &:focus-visible .mlm-play": { bgcolor: "rgba(107, 158, 168, 0.25)" } }}>
      <Box className="mlm-play" sx={{ ...ROUND_BUTTON_SX, display: "inline-flex", p: 0.75, borderRadius: "50%" }}>
        <PlayArrowRoundedIcon fontSize="small" />
      </Box>
      <Typography variant="body2" component="span">
        {t("landing.audio.escuchar")}
      </Typography>
    </ButtonBase>
  );
}
