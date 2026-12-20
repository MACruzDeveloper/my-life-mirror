import { useId, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import { useTranslation } from "react-i18next";
import { AudioPlayer, ROUND_BUTTON_SX } from "@shared/ui/components/AudioPlayer";
import { useOptionalSession } from "@shared/ui/context/SessionContext";
import { PALETTE } from "@shared/ui/theme";
import { deleteOwnSong, readOwnSong, saveOwnSong } from "../ownSongStore";

/** Una canción de 4 minutos en mp3 pesa entre 4 y 10 MB. */
const MAX_SONG_MB = 25;

interface OwnSong {
  name: string;
  url: string;
}

/**
 * RF-49: la canción de una página de categoría, en el centro de su imagen: la de
 * la app (o la que puso administración) o un archivo de la persona, que se queda
 * en su navegador. Solo suena al pulsar; entonces sale la barra, con el lápiz
 * para cambiarla.
 */
export function HeroSong({ categoryKey, appSong }: { categoryKey: string; appSong: string }) {
  const { t } = useTranslation();
  const email = useOptionalSession()?.email ?? "";
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const queryKey = ["ownSong", email, categoryKey];
  const { data: own, isPending } = useQuery<OwnSong | null>({
    queryKey,
    queryFn: async () => {
      const file = await readOwnSong(email, categoryKey);
      return file && { name: file.name, url: URL.createObjectURL(file) };
    },
    // Si el navegador no deja guardar nada (modo privado), suena la de la app.
    retry: false,
  });

  /** `null`: volver a la de la app. Devuelve `false` si el navegador no pudo guardarlo. */
  async function choose(file: File | null): Promise<boolean> {
    try {
      await (file ? saveOwnSong(email, categoryKey, file) : deleteOwnSong(email, categoryKey));
    } catch {
      return false;
    }
    if (own) URL.revokeObjectURL(own.url);
    queryClient.setQueryData<OwnSong | null>(queryKey, () => file && { name: file.name, url: URL.createObjectURL(file) });
    return true;
  }

  // Mientras no se sabe cuál es, no está: va encima de la imagen y no mueve nada al aparecer.
  if (isPending) return null;
  const source = own?.url ?? appSong;
  return (
    <>
      {/* Con `key`: al cambiar de canción, el reproductor vuelve a empezar. */}
      <AudioPlayer
        key={source}
        source={source}
        playLabel={t("cancion.escuchar")}
        pauseLabel={t("cancion.pausar")}
        closeLabel={t("cancion.cerrar")}
        StartButton={StartButton}
        actions={
          <IconButton size="small" onClick={() => setEditing(true)} aria-label={t("cancion.cambiar")} title={t("cancion.cambiar")} sx={{ color: "common.white", opacity: 0.85 }}>
            <EditOutlinedIcon fontSize="small" />
          </IconButton>
        }
      />
      {editing && <SongDialog ownName={own?.name} onChoose={choose} onClose={() => setEditing(false)} />}
    </>
  );
}

function StartButton({ onPlay }: { onPlay: () => void }) {
  const { t } = useTranslation();
  return (
    <IconButton onClick={onPlay} aria-label={t("cancion.escuchar")} sx={{ ...ROUND_BUTTON_SX, width: { xs: 64, md: 80 }, height: { xs: 64, md: 80 }, bgcolor: alpha(PALETTE.midnight, 0.35) }}>
      <PlayArrowRoundedIcon sx={{ fontSize: { xs: 36, md: 48 } }} />
    </IconButton>
  );
}

function SongDialog({ ownName, onChoose, onClose }: { ownName?: string; onChoose: (file: File | null) => Promise<boolean>; onClose: () => void }) {
  const { t } = useTranslation();
  const titleId = useId();
  const [error, setError] = useState<string>();

  async function submit(file: File | null) {
    if (file && !file.type.startsWith("audio/")) return setError(t("cancion.errorTipo"));
    if (file && file.size > MAX_SONG_MB * 1024 * 1024) return setError(t("cancion.errorTamano", { megas: MAX_SONG_MB }));
    if (await onChoose(file)) onClose();
    else setError(t("cancion.errorGuardar"));
  }

  return (
    <Dialog open onClose={onClose} aria-labelledby={titleId} fullWidth maxWidth="sm">
      <DialogTitle id={titleId}>{t("cancion.titulo")}</DialogTitle>
      <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
        <Typography variant="body2" color="text.secondary">
          {t("cancion.ayuda")}
        </Typography>
        <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
          {ownName ? t("cancion.ahoraTuya", { nombre: ownName }) : t("cancion.ahoraApp")}
        </Typography>
        {error && (
          <Typography variant="body2" color="error" role="alert">
            {error}
          </Typography>
        )}
        <Typography variant="caption" color="text.secondary">
          {t("cancion.privado")}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ flexWrap: "wrap", gap: 1, px: 3, pb: 2 }}>
        {ownName && (
          <Button onClick={() => void submit(null)} sx={{ mr: "auto" }}>
            {t("cancion.volver")}
          </Button>
        )}
        <Button onClick={onClose}>{t("comun.cerrar")}</Button>
        <Button component="label" variant="contained" color="secondary">
          {t("cancion.elegir")}
          <Box
            component="input"
            type="file"
            accept="audio/*"
            aria-label={t("cancion.elegir")}
            onChange={(changeEvent: React.ChangeEvent<HTMLInputElement>) => {
              const file = changeEvent.target.files?.[0];
              // Vacío otra vez: elegir el mismo archivo después de un error vuelve a avisar.
              changeEvent.target.value = "";
              if (file) void submit(file);
            }}
            sx={{ position: "absolute", width: 1, height: 1, opacity: 0, overflow: "hidden" }}
          />
        </Button>
      </DialogActions>
    </Dialog>
  );
}
