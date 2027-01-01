import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import { useTranslation } from "react-i18next";
import { Link as RouterLink, useLocation } from "react-router";

/**
 * RF-30: "¿Necesitas ayuda ahora?", hacia las líneas de ayuda. Igual para todo
 * el mundo y siempre a la vista: nunca aparece por algo que el usuario puntúe o
 * escriba (RES-09).
 */
export function HelpLink() {
  const { t } = useTranslation();
  return (
    <Link component={RouterLink} to="/ayuda" variant="body2" color="text.secondary" underline="always" sx={{ display: "inline-flex", alignItems: "center", minHeight: 44 }}>
      {t("ayuda.enlace")}
    </Link>
  );
}

/**
 * Pie común de las páginas, públicas y protegidas: el enlace a la ayuda (salvo en la propia ayuda)
 * y «Acerca de», en su pestaña «Sobre el proyecto» (GEO: quién hace la app, a un clic desde cualquier página).
 */
export function HelpFooter() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  return (
    <Box component="footer" sx={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 3, px: 2, py: 3 }}>
      {pathname !== "/ayuda" && <HelpLink />}
      {/* En «Acerca de» ya está, en su pestaña. */}
      {pathname !== "/sobre-el-proyecto" && pathname !== "/como-funciona" && (
        <Link component={RouterLink} to="/sobre-el-proyecto" variant="body2" color="text.secondary" underline="always" sx={{ display: "inline-flex", alignItems: "center", minHeight: 44 }}>
          {t("guia.acercaDe")}
        </Link>
      )}
    </Box>
  );
}
