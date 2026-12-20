import { Link as RouterLink } from "react-router";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import { useTranslation } from "react-i18next";
import { PAGE_MAX_WIDTH } from "@shared/ui/components/Breadcrumbs";
import { aiTabLink } from "./technologyAnchors";

/**
 * RF-49: en cada página de categoría, una línea discreta que lleva a su
 * pestaña de "La IA, para ti" en Tecnología (decisión del autor, 20 dic.: la
 * IA, presente en toda la app).
 */
export function AiHelpLink({ categoryKey }: { categoryKey: string }) {
  const { t } = useTranslation();
  return (
    <Box sx={{ maxWidth: PAGE_MAX_WIDTH, mx: "auto", px: 2, py: 2 }}>
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
        <AutoAwesomeOutlinedIcon fontSize="small" color="secondary" aria-hidden sx={{ mt: 0.25 }} />
        <Typography variant="body2" color="text.secondary">
          {t("tecnologia.enlace.texto")}{" "}
          <Link component={RouterLink} to={aiTabLink(categoryKey)} color="secondary">
            {t("tecnologia.enlace.ver")}
          </Link>
        </Typography>
      </Box>
    </Box>
  );
}
