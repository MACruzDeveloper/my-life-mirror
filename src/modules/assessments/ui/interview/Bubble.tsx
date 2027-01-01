import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import type { ScoreBand } from "../scoreBand";
import { PENDING_COLORS } from "./pendingColors";
import { NEUTRAL } from "@shared/ui/theme";

/** Etiqueta pequeña "Sin responder". */
export function PendingBadge({ label }: { label: string }) {
  return (
    <Box
      component="span"
      sx={{ px: 1, py: 0.25, borderRadius: "999px", typography: "caption", fontWeight: "fontWeightMedium", bgcolor: PENDING_COLORS.bg, color: PENDING_COLORS.fg, whiteSpace: "nowrap" }}
    >
      {label}
    </Box>
  );
}

/**
 * Burbuja de conversación — el entrevistador a la izquierda, el usuario a la derecha. La respuesta, plana:
 * sin relleno ni esquinas redondeadas, solo su borde (la banda de la puntuación queda en `data-band`). En móvil el avatar
 * va encima de su burbuja, para no quitarle ancho: la pregunta ocupa el 90 % y la respuesta, el 100 %.
 */
export function Bubble({ children, side, avatar, alt, band }: { children: React.ReactNode; side: "left" | "right"; avatar: string; alt: string; band?: ScoreBand }) {
  const isLeft = side === "left";
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", sm: isLeft ? "row" : "row-reverse" },
        alignItems: { xs: isLeft ? "flex-start" : "flex-end", sm: "flex-start" },
        gap: { xs: 1, sm: 1.5 },
      }}
    >
      <Avatar src={avatar} alt={alt} sx={{ width: { xs: 40, sm: 48 }, height: { xs: 40, sm: 48 }, flexShrink: 0 }} />
      <Box
        data-band={band}
        sx={{
          position: "relative",
          overflow: "hidden",
          bgcolor: isLeft ? "background.paper" : "transparent",
          // Su propio color de texto: encima de la foto de un capítulo, lo de alrededor va en blanco.
          color: "text.primary",
          border: "1px solid",
          borderColor: isLeft ? "divider" : NEUTRAL[300],
          borderRadius: isLeft ? "4px 20px 20px 20px" : 0,
          px: 2,
          py: 1.5,
          minWidth: 0,
          boxSizing: "border-box",
          width: { xs: isLeft ? "90%" : "100%", sm: "auto" },
          flex: { xs: "none", sm: isLeft ? "0 1 auto" : 1 },
        }}
      >
        <Box sx={{ position: "relative" }}>{children}</Box>
      </Box>
    </Box>
  );
}
