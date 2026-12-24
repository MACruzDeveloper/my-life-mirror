import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router";
import { formatDay } from "@modules/recommendations/ui/planDates";
import type { AgendaItem } from "./calendarMonth";

/** RF-48: eventos e ideas con fecha, una línea cada uno, y el enlace al calendario. Lo comparten Inicio y las páginas de categoría. */
export function UpcomingList({ items, categoryNameOf }: { items: readonly AgendaItem[]; categoryNameOf: (categoryId: string) => string }) {
  const { t, i18n } = useTranslation();
  return (
    <>
      <Box component="ul" sx={{ listStyle: "none", m: 0, mt: 1, p: 0, display: "flex", flexDirection: "column", gap: 1 }}>
        {items.map((item) => (
          <Box component="li" key={item.kind === "event" ? item.event.id : `${item.idea.categoryId}-${item.idea.templateKey}`} sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, columnGap: 1.5 }}>
            <Typography variant="body2" color="text.secondary" sx={{ flex: { sm: "0 0 130px" } }}>
              {formatDay(item.day, i18n.language)}
            </Typography>
            <Typography variant="body2" sx={{ minWidth: 0, overflowWrap: "anywhere" }}>
              {item.kind === "event" ? item.event.title : t(`recomendaciones.plantillas.${item.idea.templateKey}`, { categoria: categoryNameOf(item.idea.categoryId) })}
            </Typography>
          </Box>
        ))}
      </Box>
      <Link component={RouterLink} to="/perfil/calendario" variant="body2" sx={{ display: "inline-block", mt: 1.5 }}>
        {t("calendario.verCalendario")}
      </Link>
    </>
  );
}
