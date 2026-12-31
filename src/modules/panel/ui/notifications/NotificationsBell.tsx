import { useId, useState } from "react";
import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Link from "@mui/material/Link";
import Popover from "@mui/material/Popover";
import Typography from "@mui/material/Typography";
import RoomServiceOutlinedIcon from "@mui/icons-material/RoomServiceOutlined";
import { Trans, useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router";
import { readDismissedFollowUps } from "@modules/agenda/ui/followUps";
import { useCategoryLabel } from "@modules/categories/ui/categoryLabels";
import type { AppNotification, CategoryRef } from "@modules/panel/domain/AppNotification";
import { formatDay } from "@modules/recommendations/ui/planDates";
import { useNotifications, useNotificationsFollowSources } from "./notificationQueries";

// Preferencia de este navegador: los avisos que ya se vieron (el contador solo cuenta los nuevos).
const SEEN_KEY = "mlm.notificationsSeen";

function readSeen(): string[] {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(SEEN_KEY) ?? "[]");
    return Array.isArray(stored) ? stored.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function saveSeen(ids: string[]) {
  try {
    window.localStorage.setItem(SEEN_KEY, JSON.stringify(ids.slice(-100)));
  } catch {
    // No es crítico: el contador volverá a salir en la próxima visita.
  }
}

/**
 * La campana de la cabecera: reúne los avisos que la app ya daba en Inicio
 * (revisar la nota tras un evento, ideas con fecha que ha llegado, categorías
 * sin revisar desde hace un mes, contactos con los que apetecía quedar, fechas importantes de la semana). El número cuenta los que aún no se han
 * visto; al abrirla, dejan de ser nuevos. Todo dentro de la app: sin correo
 * ni notificaciones del sistema. Los calcula el servidor en una sola llamada
 * (antes eran siete); aquí solo se quitan las invitaciones cerradas en Inicio y
 * se cuentan los no vistos, que se guardan en este navegador.
 */
export function NotificationsBell() {
  const { t, i18n } = useTranslation();
  const titleId = useId();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [seen, setSeen] = useState(readSeen);
  const notifications = useNotifications().data;
  useNotificationsFollowSources();
  const { categoryLabel } = useCategoryLabel();
  // En su idioma por el catálogo; una categoría propia, con su nombre.
  const name = (category: CategoryRef) => categoryLabel(category.catalogId).name || category.name;

  const dismissed = readDismissedFollowUps();
  const items = (Array.isArray(notifications) ? notifications : []).filter((item) => item.kind !== "event" || !dismissed.includes(item.eventId));
  const unseen = items.filter((item) => !seen.includes(item.id)).length;

  function open(target: HTMLElement) {
    setAnchor(target);
    const next = [...new Set([...seen, ...items.map((item) => item.id)])];
    setSeen(next);
    saveSeen(next);
  }

  /** La clave y sus valores: el texto lo pinta `Trans`, que marca en negrita lo importante (`<strong>`) y escapa lo escrito por el usuario. */
  function message(item: AppNotification): { key: string; values?: Record<string, string | number> } {
    if (item.kind === "event")
      return { key: "avisos.evento", values: { titulo: item.title, categorias: new Intl.ListFormat(i18n.language, { type: "conjunction" }).format(item.categories.map(name)) } };
    if (item.kind === "meet") return { key: "avisos.quedar", values: { nombre: item.name, frecuencia: t(`contactos.frecuencias.${item.everyDays}`).toLocaleLowerCase(i18n.language) } };
    if (item.kind === "profile") return { key: "avisos.perfil" };
    if (item.kind === "decision") return { key: "avisos.decision", values: { titulo: item.title } };
    if (item.kind === "date") {
      const values = { tipo: t(`familia.fechas.tipos.${item.dateKind}`), titulo: item.title, count: item.daysUntil };
      return { key: item.daysUntil === 0 ? "avisos.fechaHoy" : item.daysUntil === 1 ? "avisos.fechaManana" : "avisos.fechaDias", values };
    }
    if (item.kind === "idea") return { key: "avisos.idea", values: { categoria: name(item.category), fecha: formatDay(item.day, i18n.language) } };
    if (item.kind === "inactive") return { key: "avisos.inactivas", values: { count: item.count } };
    if (item.kind === "retention") return { key: "avisos.plazoNuevo", values: { meses: item.months, fecha: formatDay(item.from, i18n.language) } };
    if (item.kind === "expiry") {
      // El límite, siempre con el año (`new Date(0)`): a final de diciembre, «de antes del 7 de enero» se leería como el que viene.
      const counts = { notas: item.notes, experiencias: item.experiences, decisiones: item.decisions };
      const things = Object.entries(counts).flatMap(([key, count]) => (count > 0 ? [t(`avisos.${key}`, { count })] : []));
      return {
        key: "avisos.caducidad",
        values: {
          fecha: formatDay(item.until, i18n.language),
          cosas: new Intl.ListFormat(i18n.language, { type: "conjunction" }).format(things),
          limite: formatDay(item.before, i18n.language, new Date(0)),
        },
      };
    }
    return { key: "avisos.revisar", values: { categoria: name(item.category), count: item.weeks } };
  }

  return (
    <>
      <IconButton
        aria-label={unseen > 0 ? t("avisos.botonNuevos", { count: unseen }) : t("avisos.titulo")}
        aria-haspopup="dialog"
        onClick={(clickEvent) => open(clickEvent.currentTarget)}
        sx={{ color: "inherit", borderRadius: 0, alignSelf: "stretch", px: 2 }}
      >
        <Badge badgeContent={unseen} color="error" max={9}>
          <RoomServiceOutlinedIcon />
        </Badge>
      </IconButton>
      <Popover
        open={anchor !== null}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { role: "dialog", "aria-labelledby": titleId, className: "mlm-soft-scrollbar", sx: { width: { xs: "calc(100vw - 32px)", sm: 360 }, maxHeight: 420 } } }}
      >
        <Box sx={{ p: 2 }}>
          <Typography id={titleId} variant="h3" component="h2" sx={{ mb: 1 }}>
            {t("avisos.titulo")}
          </Typography>
          {items.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              {t("avisos.ninguno")}
            </Typography>
          ) : (
            <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column" }}>
              {items.map((item) => (
                <Box component="li" key={item.id} sx={{ py: 1.25, borderTop: 1, borderColor: "divider", "&:first-of-type": { borderTop: 0 } }}>
                  <Link component={RouterLink} to={item.link} onClick={() => setAnchor(null)} underline="hover" color="text.primary" variant="compact">
                    <Trans i18nKey={message(item).key} values={message(item).values} components={{ strong: <strong /> }} />
                  </Link>
                </Box>
              ))}
            </Box>
          )}
        </Box>
      </Popover>
    </>
  );
}
