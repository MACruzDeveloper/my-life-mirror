import { type ElementType, type ReactNode, useId } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { SECTION_SPACING } from "./landingLayout";
import { LAYOUT } from "@shared/ui/layout";

/**
 * Un bloque de una página de categoría: icono, título, una línea de contexto y su contenido, con el espacio de todos.
 * `id`: para llegar a él desde otro bloque (`revealSection`); al bajar, queda por debajo de la cabecera fija.
 */
export function LandingSection({ id, icon: Icon, title, intro, children }: { id?: string; icon: ElementType; title: string; intro?: string; children: ReactNode }) {
  const titleId = useId();
  return (
    <Box sx={{ py: SECTION_SPACING }}>
      <Box component="section" id={id} aria-labelledby={titleId} sx={{ maxWidth: LAYOUT.page, mx: "auto", px: 2, scrollMarginTop: 88 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: intro ? 0 : 2 }}>
          <Icon color="primary" />
          <Typography id={titleId} variant="h2">
            {title}
          </Typography>
        </Box>
        {intro && (
          <Typography variant="body1" color="text.secondary" className="mlm-pretty" sx={{ mb: 2.5, maxWidth: LAYOUT.prose }}>
            {intro}
          </Typography>
        )}
        {children}
      </Box>
    </Box>
  );
}
