import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import { useTranslation } from "react-i18next";
import { mapsSearchUrl } from "@modules/adventure/domain/AdventureActivity";

/** Tarjetas de título y texto que solo informan, de 1 a 3 columnas (RF-49). */
export function InfoCardList({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <Box component="ul" aria-label={label} sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3, 1fr)" }, gap: 2 }}>
      {children}
    </Box>
  );
}

export function InfoCard({ title, children, footer }: { title: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <Box component="li" sx={{ display: "flex", flexDirection: "column", gap: 1, p: 2, border: 1, borderColor: "divider", borderRadius: 2, bgcolor: "background.paper" }}>
      <Typography variant="subtitle2" component="h3">
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
        {children}
      </Typography>
      {footer}
    </Box>
  );
}

/** "Buscar cerca de ti" en Google Maps, en otra pestaña. `label` es el texto visible; `query`, lo que se busca. */
export function MapsLink({ query, label }: { query: string; label: string }) {
  const { t } = useTranslation();
  return (
    <Link href={mapsSearchUrl(query)} target="_blank" rel="noopener noreferrer" variant="body2" aria-label={t("familia.buscarEtiqueta", { busqueda: query })} sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, alignSelf: "flex-start" }}>
      <PlaceOutlinedIcon fontSize="small" aria-hidden />
      {label}
    </Link>
  );
}
