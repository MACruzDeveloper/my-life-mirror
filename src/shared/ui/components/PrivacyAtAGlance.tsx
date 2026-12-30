import type { ComponentType } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { SvgIconProps } from "@mui/material/SvgIcon";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import { useTranslation } from "react-i18next";

/** Los puntos de la tarjeta, en orden. Cada uno tiene su título y su texto en `confianza.puntos.<clave>`. */
const PRIVACY_POINTS = ["soloTu", "cifrado", "ue", "nuncaPedimos", "ia", "control"] as const;
type PrivacyPoint = (typeof PRIVACY_POINTS)[number];

const ICONS: Record<PrivacyPoint, ComponentType<SvgIconProps>> = {
  soloTu: VisibilityOffOutlinedIcon,
  cifrado: LockOutlinedIcon,
  ue: PublicOutlinedIcon,
  nuncaPedimos: BlockOutlinedIcon,
  ia: AutoAwesomeOutlinedIcon,
  control: FileDownloadOutlinedIcon,
};

/**
 * "Tu privacidad en 5 segundos": lo esencial de la política, para quien no la lee entera.
 * Tarjeta destacada (docs/design.md): borde fino y una línea de acento arriba. Cada frase tiene
 * que ser cierta en el código (SEC-06, RF-40, RF-45): si cambia lo que se guarda o se envía, se cambia aquí.
 */
export function PrivacyAtAGlance({ id }: { id?: string }) {
  const { t } = useTranslation();
  return (
    <Box
      component="section"
      id={id}
      aria-labelledby="privacidad-resumen-titulo"
      sx={{ p: 2, border: 1, borderColor: "divider", borderTop: 3, borderTopColor: "secondary.main", bgcolor: "background.paper" }}
    >
      <Typography id="privacidad-resumen-titulo" variant="h3" component="h2" sx={{ mb: 1.5 }}>
        {t("confianza.titulo")}
      </Typography>
      <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
        {PRIVACY_POINTS.map((point) => {
          const Icon = ICONS[point];
          return (
            <Box component="li" key={point} sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
              <Icon aria-hidden sx={{ color: "accent.text" }} />
              <Box>
                <Typography variant="subtitle2" component="h3">
                  {t(`confianza.puntos.${point}.titulo`)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t(`confianza.puntos.${point}.texto`)}
                </Typography>
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
