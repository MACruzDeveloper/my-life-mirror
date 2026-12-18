import { useState } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import { Link as RouterLink } from "react-router";
import { useTranslation } from "react-i18next";
import { ADVENTURE_ACTIVITIES, type AdventureActivity, mapsSearchUrl } from "@modules/adventure/domain/AdventureActivity";
import { ActivityThumb } from "./activityThumbs";
import { useAdventureWishes, useToggleAdventureWish } from "./adventureQueries";

/**
 * Una experiencia de Aventura vista desde otra página (`alsoIn`, RF-49): la
 * misma marca "Quiero probarlo", que se guarda en Aventura y se ve en todas.
 * "Lo he hecho" se queda en Aventura, que es donde se convierte en un reto superado.
 */
export function AdventureWishCard({ activity }: { activity: AdventureActivity }) {
  const { t } = useTranslation();
  const wished = (useAdventureWishes().data ?? []).includes(activity.key);
  const toggle = useToggleAdventureWish();
  const [failed, setFailed] = useState(false);
  const name = t(`aventura.actividades.${activity.key}.nombre`);
  const search = t(`aventura.actividades.${activity.key}.buscar`);
  return (
    <Box component="li" aria-label={name} sx={{ display: "flex", flexDirection: "column", gap: 1, p: 2, border: 1, borderColor: wished ? "secondary.main" : "divider", borderRadius: 2, bgcolor: "background.paper" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <Box sx={{ width: 48, height: 48, flexShrink: 0, borderRadius: 1, overflow: "hidden", "& img": { width: "100%", height: "100%", objectFit: "cover", display: "block" } }}>
          <ActivityThumb activity={activity} index={ADVENTURE_ACTIVITIES.indexOf(activity)} fill />
        </Box>
        <Box>
          <Typography variant="subtitle2" component="h3">
            {name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t("aventura.edad", { count: activity.minAge })} ·{" "}
            <Link component={RouterLink} to="/categorias/aventura" color="inherit">
              {t("aventura.deAventura")}
            </Link>
          </Typography>
        </Box>
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
        {t(`aventura.actividades.${activity.key}.descripcion`)}
      </Typography>
      <Chip
        size="small"
        icon={wished ? <StarIcon /> : <StarBorderIcon />}
        label={t("aventura.ventana.quiero")}
        color={wished ? "secondary" : "default"}
        variant={wished ? "filled" : "outlined"}
        aria-pressed={wished}
        onClick={() => {
          setFailed(false);
          void toggle(activity.key, !wished).then((saved) => setFailed(!saved));
        }}
        sx={{ alignSelf: "flex-start" }}
      />
      {failed && (
        <Typography role="alert" variant="caption" color="error">
          {t("aventura.ventana.error")}
        </Typography>
      )}
      <Link
        href={mapsSearchUrl(search)}
        target="_blank"
        rel="noopener noreferrer"
        variant="body2"
        aria-label={t("aficiones.buscarEtiqueta", { busqueda: search })}
        sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, alignSelf: "flex-start" }}
      >
        <PlaceOutlinedIcon fontSize="small" aria-hidden />
        {t("aventura.ventana.buscar")}
      </Link>
    </Box>
  );
}
