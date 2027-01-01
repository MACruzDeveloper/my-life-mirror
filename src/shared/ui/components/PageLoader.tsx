import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";

/**
 * Indicador de carga de una pantalla entera. La separación va con relleno (`pt`), no con margen:
 * un margen superior colapsa hasta el `body` y, al llegar el contenido, toda la página saltaba 64 px
 * (CLS de 1,0 en Lighthouse, 18 oct.).
 *
 * Ocupa al menos una pantalla: así el pie empieza fuera de la vista y no salta cuando llega el contenido
 * (en Inicio, 0,048 de CLS en móvil, 26 dic.).
 *
 * Aparece solo si la espera se nota (`mlm-delayed-in`, 400 ms): al navegar, la pantalla nueva suele tener
 * ya sus datos o los tiene enseguida (precarga al apuntar al enlace, `routePreload.ts`), y un indicador
 * que sale y se va en un instante es un parpadeo. Mientras, el hueco queda reservado igual.
 *
 * Con «reducir movimiento», MUI para el giro y queda un arco quieto que parece un fallo: entonces se
 * ve también el texto. Lo lee solo el indicador (`aria-label`), para no decirlo dos veces.
 */
export function PageLoader() {
  const { t } = useTranslation();
  return (
    <Box className="mlm-delayed-in" sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1, pt: 8, minHeight: "100dvh" }}>
      <CircularProgress aria-label={t("comun.cargando")} />
      <Typography aria-hidden variant="body2" color="text.secondary" sx={{ display: "none", "@media (prefers-reduced-motion: reduce)": { display: "block" } }}>
        {t("comun.cargando")}
      </Typography>
    </Box>
  );
}
