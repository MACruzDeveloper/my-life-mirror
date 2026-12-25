import { useId } from "react";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import LinearProgress from "@mui/material/LinearProgress";
import Typography from "@mui/material/Typography";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useTranslation } from "react-i18next";
import { PENDING_COLORS } from "./pendingColors";
import { ACCENT_SCALE, NEUTRAL, SEMANTIC } from "@shared/ui/theme";

export type ProgressStatus = { kind: "unanswered" } | { kind: "unsaved" } | { kind: "savedToday" } | { kind: "saved"; recordedAt: string };

export interface ProgressItem {
  categoryId: string;
  name: string;
  status: ProgressStatus;
}

/** Color del punto de cada estado: gris azulado para lo pendiente (como "Sin responder", RN-04), ámbar sin guardar, acento oscuro guardada hoy y gris guardada antes. Siempre con su texto al lado. */
const STATUS_COLORS: Record<ProgressStatus["kind"], string> = { unanswered: PENDING_COLORS.border, unsaved: SEMANTIC.unsaved.main, savedToday: ACCENT_SCALE[900], saved: NEUTRAL[500] };

/**
 * UX-05: progreso de la entrevista en la columna derecha (escritorio): cuántas
 * categorías activas tienen respuesta y el estado de cada una. Tocar una lleva
 * a su pregunta. Acordeón como los de las categorías, abierto por defecto. La página lo deja fijo al desplazarse y lo oculta en móvil (la
 * página enseña los accesos directos de arriba).
 */
export function InterviewProgress({ items, onSelect }: { items: ProgressItem[]; onSelect: (categoryId: string) => void }) {
  const { t, i18n } = useTranslation();
  const titleId = useId();
  const answered = items.filter((item) => item.status.kind !== "unanswered").length;

  const statusText = (status: ProgressStatus) => {
    if (status.kind === "unanswered") return t("entrevista.sinResponder");
    if (status.kind === "unsaved") return t("entrevista.estadoSinGuardar");
    if (status.kind === "savedToday") return t("entrevista.estadoGuardadaHoy");
    return t("entrevista.estadoGuardada", { fecha: new Date(status.recordedAt).toLocaleDateString(i18n.language, { day: "numeric", month: "long" }) });
  };

  return (
    <Box component="aside" aria-labelledby={titleId}>
    <Accordion defaultExpanded disableGutters elevation={0} sx={{ bgcolor: "background.default", borderRadius: 0, "&::before": { display: "none" }, overflow: "hidden" }}>
      {/* El resumen (cuántas respondidas y la barra) va en la cabecera: se ve también plegado. */}
      <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ "& .MuiAccordionSummary-content": { flexDirection: "column", mr: 1 } }}>
        <Typography id={titleId} variant="subtitle1" component="span">
          {t("entrevista.progresoTitulo")}
        </Typography>
        <Typography variant="body2" color="text.secondary" component="span" sx={{ mb: 1 }}>
          {t("entrevista.progresoResumen", { respondidas: answered, total: items.length })}
        </Typography>
        <LinearProgress variant="determinate" value={items.length === 0 ? 0 : (answered / items.length) * 100} aria-hidden sx={{ height: 6, borderRadius: 3 }} />
      </AccordionSummary>
      <AccordionDetails sx={{ pt: 0 }}>
      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column", gap: 0.5 }}>
        {items.map((item) => (
          <Box component="li" key={item.categoryId}>
            <ButtonBase
              onClick={() => onSelect(item.categoryId)}
              sx={{ width: "100%", justifyContent: "flex-start", textAlign: "left", gap: 1, px: 1, py: 0.75, "&:hover": { bgcolor: "action.hover" } }}
            >
              <Box component="span" aria-hidden sx={{ width: 10, height: 10, borderRadius: "50%", flexShrink: 0, bgcolor: STATUS_COLORS[item.status.kind] }} />
              <Box component="span" sx={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                <Typography component="span" variant="body2">
                  {item.name}
                </Typography>
                <Typography component="span" variant="caption" color="text.secondary">
                  {statusText(item.status)}
                </Typography>
              </Box>
            </ButtonBase>
          </Box>
        ))}
      </Box>
      </AccordionDetails>
    </Accordion>
    </Box>
  );
}
