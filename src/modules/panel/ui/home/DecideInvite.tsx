import { useId } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import BalanceOutlinedIcon from "@mui/icons-material/BalanceOutlined";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router";
import { DECIDE_ANCHOR } from "@modules/decisions/ui/DecisionsSection";

/**
 * RF-51, parte C, en Inicio: una invitación a «Ayúdame a decidir», que se abre en
 * Resultados. No lee datos: se pinta a la vez que el resto y no mueve nada (CLS).
 */
export function DecideInvite() {
  const { t } = useTranslation();
  const titleId = useId();
  return (
    <Box component="section" aria-labelledby={titleId} sx={{ p: 2.5, borderRadius: 0, border: 1, borderColor: "divider", bgcolor: "background.paper", display: "flex", flexDirection: "column", gap: 1 }}>
      <Typography id={titleId} variant="h3" component="h2">
        {t("decisiones.inicioAyuda.titulo")}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {t("decisiones.inicioAyuda.texto")}
      </Typography>
      <Button component={RouterLink} to={`/perfil/resultados#${DECIDE_ANCHOR}`} size="small" variant="outlined" startIcon={<BalanceOutlinedIcon />} sx={{ alignSelf: "flex-start", mt: 0.5 }}>
        {t("decisiones.inicioAyuda.boton")}
      </Button>
    </Box>
  );
}
