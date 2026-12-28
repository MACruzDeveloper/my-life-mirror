import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import CloseIcon from "@mui/icons-material/Close";
import EmojiEventsOutlinedIcon from "@mui/icons-material/EmojiEventsOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import { useTranslation } from "react-i18next";
import { type AdventureActivity, mapsSearchUrl } from "@modules/adventure/domain/AdventureActivity";
import { useMilestoneActions } from "@modules/agenda/ui/milestoneQueries";
import { ActivityThumb } from "./activityThumbs";
import { activityThumb } from "./activityThumbUrls";
import { useToggleAdventureWish } from "./adventureQueries";
import { NewTabNotice } from "@shared/ui/components/NewTabNotice";

const TIPS = ["1", "2", "3", "4"] as const;

/**
 * RF-49 (Aventura): la ventana de una experiencia. Qué es, qué necesitas, qué
 * mirar antes de reservar y una búsqueda en Google Maps (sin empresas
 * concretas: no las conocemos y cada persona vive en un sitio). "Quiero
 * probarlo" la guarda; "Lo he hecho" la apunta en "Retos superados".
 */
export function ActivityDialog({ activity, index, wished, onClose }: { activity: AdventureActivity; index: number; wished: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const fullScreen = useMediaQuery(useTheme().breakpoints.down("sm"));
  const toggleWish = useToggleAdventureWish();
  const { addMilestone } = useMilestoneActions("aventura");
  const [status, setStatus] = useState<"idle" | "done" | "failed">("idle");
  const base = `aventura.actividades.${activity.key}`;
  const name = t(`${base}.nombre`);

  async function handleToggle() {
    setStatus((await toggleWish(activity.key, !wished)) ? "idle" : "failed");
  }

  async function handleDone() {
    const now = new Date();
    setStatus((await addMilestone({ title: name, year: now.getFullYear(), month: now.getMonth() + 1 })) ? "done" : "failed");
  }

  return (
    <Dialog open onClose={onClose} fullScreen={fullScreen} fullWidth maxWidth="sm" aria-labelledby="actividad-titulo">
      {/* La imagen, sin comerse la ventana: en escritorio, como mucho 240 px de alto. */}
      <Box sx={{ position: "relative", height: { xs: 220, sm: 240 }, flexShrink: 0 }}>
        <ActivityThumb activity={activity} index={index} fill />
        {activityThumb(activity.key) && (
          <Typography variant="caption" sx={{ position: "absolute", left: 8, bottom: 8, px: 0.75, bgcolor: "rgba(0, 0, 0, 0.6)", color: "common.white" }}>
            {t("landing.imagenIA")}
          </Typography>
        )}
        <IconButton onClick={onClose} aria-label={t("aventura.ventana.cerrar")} sx={{ position: "absolute", top: 8, right: 8, bgcolor: "background.paper", "&:hover": { bgcolor: "background.paper" } }}>
          <CloseIcon />
        </IconButton>
      </Box>
      <DialogTitle id="actividad-titulo" sx={{ pb: 1 }}>
        {name}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 2 }}>
          <Chip size="small" label={t(`aventura.filtros.${activity.element}`)} />
          <Chip size="small" label={t(`aventura.emocion.${activity.thrill}`)} />
          <Chip size="small" label={t("aventura.edad", { count: activity.minAge })} />
          <Chip size="small" label={t(`aventura.precio.${activity.price}`)} />
        </Box>
        <Typography variant="body1" sx={{ mb: 2 }}>
          {t(`${base}.descripcion`)}
        </Typography>
        <Typography variant="subtitle2" component="h3">
          {t("aventura.ventana.necesitas")}
        </Typography>
        <Typography variant="body2" sx={{ mb: 2 }}>
          {t(`${base}.necesitas`)}
        </Typography>
        <Typography variant="subtitle2" component="h3">
          {t("aventura.ventana.antes")}
        </Typography>
        <Box component="ul" sx={{ mt: 0.5, mb: 2, pl: 2.5 }}>
          {TIPS.map((tip) => (
            <Typography key={tip} component="li" variant="body2">
              {t(`aventura.ventana.consejos.${tip}`)}
            </Typography>
          ))}
        </Box>
        <Button variant="contained" color="secondary" href={mapsSearchUrl(t(`${base}.buscar`))} target="_blank" rel="noopener noreferrer" endIcon={<OpenInNewIcon />}>
          {t("aventura.ventana.buscar")}
          <NewTabNotice />
        </Button>
        <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 0.5, mb: 2 }}>
          {t("aventura.ventana.buscarNota")}
        </Typography>
        <Typography variant="caption" color="text.secondary" component="p">
          {t("aventura.ventana.aviso")}
        </Typography>
        {status !== "idle" && (
          <Typography role="status" variant="body2" sx={{ mt: 1.5, color: status === "failed" ? "error.main" : "success.main" }}>
            {status === "failed" ? t("aventura.ventana.error") : t("aventura.ventana.hechoApuntado")}
          </Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, flexWrap: "wrap", gap: 1 }}>
        <Button onClick={handleToggle} aria-pressed={wished} startIcon={wished ? <StarIcon /> : <StarBorderIcon />} variant={wished ? "contained" : "outlined"} color="secondary">
          {t("aventura.ventana.quiero")}
        </Button>
        <Button onClick={handleDone} disabled={status === "done"} startIcon={<EmojiEventsOutlinedIcon />}>
          {t("aventura.ventana.hecho")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
