import { type ElementType, type ReactNode, useId } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { PAGE_MAX_WIDTH } from "@shared/ui/components/Breadcrumbs";
import { SECTION_SPACING } from "./landingLayout";

/** Un bloque de una página de categoría: icono, título, una línea de contexto y su contenido, con el espacio de todos. */
export function LandingSection({ icon: Icon, title, intro, children }: { icon: ElementType; title: string; intro?: string; children: ReactNode }) {
  const titleId = useId();
  return (
    <Box sx={{ py: SECTION_SPACING }}>
      <Box component="section" aria-labelledby={titleId} sx={{ maxWidth: PAGE_MAX_WIDTH, mx: "auto", px: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: intro ? 0 : 2 }}>
          <Icon color="primary" />
          <Typography id={titleId} variant="h6" component="h2">
            {title}
          </Typography>
        </Box>
        {intro && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            {intro}
          </Typography>
        )}
        {children}
      </Box>
    </Box>
  );
}
