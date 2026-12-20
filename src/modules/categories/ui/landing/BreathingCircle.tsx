import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import { alpha, keyframes } from "@mui/material/styles";
import { PALETTE } from "@shared/ui/theme";

/** Crece 4 segundos y baja 6: soltar el aire más despacio de lo que entra. */
const breathe = keyframes({ "0%, 100%": { transform: "scale(0.72)" }, "40%": { transform: "scale(1)" } });

/**
 * El círculo que acompasa la respiración (10 s por vuelta): lo comparten
 * «Medita ahora» (Espiritualidad) y «Respira» (Salud). Sin animación si la
 * persona ha pedido menos movimiento. Dentro, lo que se quiera (el tiempo que queda).
 */
export function BreathingCircle({ paused, children }: { paused: boolean; children: ReactNode }) {
  return (
    <Box sx={{ position: "relative", width: 200, height: 200, display: "grid", placeItems: "center" }}>
      <Box
        aria-hidden
        sx={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          border: `2px solid ${PALETTE.countryBlue}`,
          bgcolor: alpha(PALETTE.midnight, 0.35),
          animation: `${breathe} 10s ease-in-out infinite`,
          animationPlayState: paused ? "paused" : "running",
          "@media (prefers-reduced-motion: reduce)": { animation: "none" },
        }}
      />
      {children}
    </Box>
  );
}
