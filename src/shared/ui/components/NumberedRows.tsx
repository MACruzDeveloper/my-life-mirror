import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { type Theme, alpha } from "@mui/material/styles";
import { LAYOUT } from "../layout";

const ROW_BORDER = { borderColor: (theme: Theme) => alpha(theme.palette.common.white, 0.3) };

/**
 * Una lista de pasos en filas, separadas por una línea fina y con su número («01», «02»…) a la izquierda. Sobre la
 * foto de un capítulo (texto blanco). La lista ya es ordenada: el número es solo visual.
 */
export function NumberedRows({ items, label }: { items: string[]; label: string }) {
  return (
    <Box component="ol" aria-label={label} sx={{ listStyle: "none", p: 0, my: { xs: 3, sm: 4 }, maxWidth: LAYOUT.prose, borderTop: 1, ...ROW_BORDER }}>
      {items.map((item, index) => (
        <Box component="li" key={item} sx={{ display: "grid", gridTemplateColumns: "2.5rem minmax(0, 1fr)", alignItems: "baseline", py: { xs: 1.5, sm: 2 }, borderBottom: 1, ...ROW_BORDER }}>
          <Typography variant="overline" component="span" aria-hidden sx={{ opacity: 0.85 }}>
            {String(index + 1).padStart(2, "0")}
          </Typography>
          <Typography variant="h3" component="span" sx={{ fontWeight: "fontWeightRegular" }}>
            {item}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
