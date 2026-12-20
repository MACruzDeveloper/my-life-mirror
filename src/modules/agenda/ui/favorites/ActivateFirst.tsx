import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router";

/** En una categoría sensible sin activar no se guarda nada: activarla es lo que pide el consentimiento (RF-04). */
export function ActivateFirst() {
  const { t } = useTranslation();
  return (
    <Typography variant="body2" color="text.secondary">
      {t("activarPrimero.texto")}{" "}
      <Link component={RouterLink} to="/categorias">
        {t("activarPrimero.enlace")}
      </Link>
    </Typography>
  );
}
