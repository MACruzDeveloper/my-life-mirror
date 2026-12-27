import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

/** Cuánto se inclina, como mucho, el brazo de la balanza. */
const MAX_TILT_DEG = 14;

/**
 * RF-51, parte C: una balanza sencilla que se inclina hacia lo que pesa más (los
 * pros a la izquierda). El movimiento está en skin.css (`mlm-scale-*`): sin él
 * con «reducir movimiento». Los platillos se quedan rectos. La ilustración más
 * trabajada queda para más adelante, con la animación de la portada.
 */
export function ScaleBalance({ pros, cons, prosLabel, consLabel, ariaLabel }: { pros: number; cons: number; prosLabel: string; consLabel: string; ariaLabel: string }) {
  const total = pros + cons;
  const tilt = total === 0 ? 0 : ((cons - pros) / total) * MAX_TILT_DEG;
  const pan = { position: "absolute", top: 0, width: 72, py: 0.5, textAlign: "center", border: 1, bgcolor: "background.paper" } as const;
  return (
    <Box role="img" aria-label={ariaLabel} sx={{ position: "relative", width: 240, height: 88, mx: "auto", "--mlm-tilt": `${tilt}deg` }}>
      <Box aria-hidden sx={{ position: "absolute", left: "50%", top: 12, bottom: 0, width: 3, ml: "-1.5px", bgcolor: "text.primary" }} />
      <Box aria-hidden sx={{ position: "absolute", left: "calc(50% - 24px)", right: "calc(50% - 24px)", bottom: 0, height: 3, bgcolor: "text.primary" }} />
      <Box aria-hidden className="mlm-scale-beam" sx={{ position: "absolute", left: 0, right: 0, top: 12, height: 3, bgcolor: "text.primary" }}>
        <Box className="mlm-scale-pan" sx={{ ...pan, left: 0, mt: 1, borderColor: "secondary.main" }}>
          <Typography variant="caption" component="span">
            {prosLabel} {pros}
          </Typography>
        </Box>
        <Box className="mlm-scale-pan" sx={{ ...pan, right: 0, mt: 1, borderColor: "text.secondary" }}>
          <Typography variant="caption" component="span">
            {consLabel} {cons}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
