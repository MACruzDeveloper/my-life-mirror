import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import { alpha, keyframes } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import { PALETTE } from "@shared/ui/theme";

/** Una vuelta: crece 4 segundos y baja 6 (soltar el aire más despacio de lo que entra). */
const CYCLE = "10s";
const breathe = keyframes({ "0%, 100%": { transform: "scale(0.72)" }, "40%": { transform: "scale(1)" } });

// Los avisos, con el mismo ciclo: «Coge aire» mientras crece (0-40 %) y «Suelta» mientras baja, con un fundido corto.
const inhaleFade = keyframes({ "0%, 36%": { opacity: 1 }, "42%, 96%": { opacity: 0 }, "100%": { opacity: 1 } });
const exhaleFade = keyframes({ "0%, 36%": { opacity: 0 }, "42%, 96%": { opacity: 1 }, "100%": { opacity: 0 } });
// Con «reducir movimiento», el círculo no se mueve, pero la guía sigue: el texto cambia de golpe, sin fundido.
const inhaleStep = keyframes({ "0%": { opacity: 1 }, "40%, 100%": { opacity: 0 } });
const exhaleStep = keyframes({ "0%": { opacity: 0 }, "40%, 100%": { opacity: 1 } });

function cueSx(fade: string, step: string, paused: boolean) {
  return {
    gridArea: "1 / 1",
    textAlign: "center",
    animation: `${fade} ${CYCLE} linear infinite`,
    animationPlayState: paused ? "paused" : "running",
    "@media (prefers-reduced-motion: reduce)": { animation: `${step} ${CYCLE} step-end infinite` },
  } as const;
}

/**
 * El círculo que acompasa la respiración (10 s por vuelta): lo comparten
 * «Medita ahora» (Espiritualidad) y «Respira» (Salud). Dentro, lo que se quiera
 * (el tiempo que queda) y, debajo, «Coge aire» o «Suelta» en cada momento
 * (animations.md, 3.1): así se sigue también sin mirar el círculo, y con
 * «reducir movimiento», cuando el círculo se queda quieto. Los avisos no se
 * leen en voz alta (cambian cada pocos segundos); el ritmo lo explica el texto
 * fijo de cada página.
 */
export function BreathingCircle({ paused, children }: { paused: boolean; children: ReactNode }) {
  const { t } = useTranslation();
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
          animation: `${breathe} ${CYCLE} ease-in-out infinite`,
          animationPlayState: paused ? "paused" : "running",
          "@media (prefers-reduced-motion: reduce)": { animation: "none" },
        }}
      />
      <Box sx={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 0.5 }}>
        {children}
        <Box aria-hidden sx={{ display: "grid", typography: "body1", fontWeight: "fontWeightMedium", letterSpacing: "0.02em" }}>
          <Box component="span" sx={cueSx(inhaleFade, inhaleStep, paused)}>
            {t("meditar.cogeAire")}
          </Box>
          <Box component="span" sx={cueSx(exhaleFade, exhaleStep, paused)}>
            {t("meditar.suelta")}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
