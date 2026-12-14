import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Skeleton from "@mui/material/Skeleton";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import { useTranslation } from "react-i18next";
import { MAX_FAVORITE_NAME_LENGTH, MEETING_FREQUENCIES } from "@modules/agenda/domain/Favorite";
import { MAX_EVENT_TITLE_LENGTH } from "@modules/agenda/domain/UserEvent";
import { dayFromToday, formatDay } from "@modules/recommendations/ui/planDates";
import { type FavoriteDto, useFavoriteActions, useFavorites } from "../favoriteQueries";
import { type MeetingStatus, meetingStatus } from "../meetingReminders";
import { useEventActions, useEvents } from "../queries";

/** El ancla de esta sección: a ella lleva el aviso de la campana. */
export const CONTACTS_ANCHOR = "contactos";

/**
 * RF-49 (Vida social): los contactos, con cada cuánto apetece verse. "Hemos
 * quedado" apunta el día de hoy (y se puede deshacer); "Poner fecha" crea un
 * plan con su nombre en el calendario. Si se acerca el tiempo elegido y no hay
 * plan, lo recuerda la campana. No es obligatorio ni cambia la nota (RN-04).
 * Privado: son nombres de otras personas.
 */
export function ContactsSection({ categoryId }: { categoryId?: string }) {
  const { t } = useTranslation();
  const { hash } = useLocation();
  const rootRef = useRef<HTMLDivElement>(null);
  const favorites = useFavorites();
  const events = useEvents();
  const actions = useFavoriteActions();
  const { addEvent } = useEventActions();
  const [name, setName] = useState("");
  const [everyDays, setEveryDays] = useState("");
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  // El último "Hemos quedado" y la fecha que había antes, para deshacerlo.
  const [undo, setUndo] = useState<{ id: string; previous: string | null }>();
  const contacts = (Array.isArray(favorites.data) ? favorites.data : []).filter((favorite) => favorite.kind === "person");
  const eventList = Array.isArray(events.data) ? events.data : [];

  // Desde el aviso de la campana: cuando ya hay lista (y la página ha crecido), se baja hasta aquí.
  useEffect(() => {
    if (hash === `#${CONTACTS_ANCHOR}` && !favorites.isPending) rootRef.current?.scrollIntoView?.({ block: "start" });
  }, [hash, favorites.isPending]);

  async function handleSubmit(submitEvent: React.FormEvent) {
    submitEvent.preventDefault();
    if (!name.trim()) return;
    setSending(true);
    const frequency = MEETING_FREQUENCIES.find((option) => String(option) === everyDays);
    const added = await actions.addFavorite({ kind: "person", name: name.trim(), ...(frequency ? { everyDays: frequency } : {}) });
    setSending(false);
    setFailed(!added);
    if (added) {
      setName("");
      setEveryDays("");
    }
  }

  async function markMet(contact: FavoriteDto) {
    const saved = await actions.setLastMet(contact.id, dayFromToday(0));
    setFailed(!saved);
    if (saved) setUndo({ id: contact.id, previous: contact.lastMetOn ?? null });
  }

  async function undoMet({ id, previous }: { id: string; previous: string | null }) {
    const saved = await actions.setLastMet(id, previous);
    setFailed(!saved);
    if (saved) setUndo(undefined);
  }

  async function plan(contact: FavoriteDto, day: string) {
    const added = await addEvent({ title: t("contactos.quedarCon", { nombre: contact.name }).slice(0, MAX_EVENT_TITLE_LENGTH), day, categoryIds: categoryId ? [categoryId] : [] });
    setFailed(!added);
  }

  return (
    <Box ref={rootRef} id={CONTACTS_ANCHOR} sx={{ scrollMarginTop: { xs: 170, sm: 140 }, display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "2fr 3fr" }, gap: 3, p: 2.5, border: 1, borderColor: "divider", bgcolor: "background.paper" }}>
      <Box component="form" onSubmit={handleSubmit} aria-label={t("contactos.anadirTitulo")} sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
        <Typography variant="subtitle2" component="h3">
          {t("contactos.anadirTitulo")}
        </Typography>
        <TextField
          label={t("contactos.nombre")}
          placeholder={t("contactos.ejemplo")}
          value={name}
          onChange={(changeEvent) => setName(changeEvent.target.value)}
          size="small"
          required
          autoComplete="off"
          slotProps={{ htmlInput: { maxLength: MAX_FAVORITE_NAME_LENGTH } }}
        />
        <TextField select label={t("contactos.frecuencia")} value={everyDays} onChange={(changeEvent) => setEveryDays(changeEvent.target.value)} size="small" helperText={t("contactos.frecuenciaAyuda")}>
          <MenuItem value="">{t("contactos.sinFrecuencia")}</MenuItem>
          {MEETING_FREQUENCIES.map((option) => (
            <MenuItem key={option} value={String(option)}>
              {t(`contactos.frecuencias.${option}`)}
            </MenuItem>
          ))}
        </TextField>
        <Button type="submit" variant="contained" color="secondary" disabled={sending || favorites.isPending} sx={{ alignSelf: { sm: "flex-start" } }}>
          {t("contactos.anadir")}
        </Button>
        {failed && (
          <Typography variant="body2" color="error" role="alert">
            {t("contactos.error")}
          </Typography>
        )}
        <Typography variant="caption" color="text.secondary" component="p">
          {t("contactos.privado")}
        </Typography>
      </Box>
      {favorites.isPending ? (
        <Skeleton variant="rectangular" height={120} aria-hidden />
      ) : contacts.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {t("contactos.ninguno")}
        </Typography>
      ) : (
        <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column", gap: 1.5 }}>
          {contacts.map((contact) => (
            <ContactRow
              key={contact.id}
              contact={contact}
              status={meetingStatus(contact, eventList)}
              canPlan={!events.isPending && categoryId !== undefined}
              onPlan={(day) => void plan(contact, day)}
              onMet={() => void markMet(contact)}
              onUndo={undo?.id === contact.id ? () => void undoMet(undo) : undefined}
              onDelete={() => void actions.deleteFavorite(contact.id).then((deleted) => setFailed(!deleted))}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}

interface ContactRowProps {
  contact: FavoriteDto;
  status: MeetingStatus;
  canPlan: boolean;
  onPlan: (day: string) => void;
  onMet: () => void;
  onUndo?: () => void;
  onDelete: () => void;
}

function ContactRow({ contact: { name, everyDays, lastMetOn }, status, canPlan, onPlan, onMet, onUndo, onDelete }: ContactRowProps) {
  const { t, i18n } = useTranslation();
  const [planning, setPlanning] = useState(false);
  const [day, setDay] = useState(() => dayFromToday(7));
  const metToday = lastMetOn === dayFromToday(0);
  const details = [
    everyDays && t(`contactos.frecuencias.${everyDays}`),
    lastMetOn && (metToday ? t("contactos.hoy") : t("contactos.ultimaVez", { fecha: formatDay(lastMetOn, i18n.language) })),
    status.plannedFor && t("contactos.planeado", { fecha: formatDay(status.plannedFor, i18n.language) }),
    status.remind && t("contactos.pronto"),
  ].filter(Boolean);

  function handlePlan(submitEvent: React.FormEvent) {
    submitEvent.preventDefault();
    setPlanning(false);
    onPlan(day);
  }

  return (
    <Box component="li" sx={{ borderLeft: 3, borderColor: "secondary.main", pl: 1.5 }}>
      <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 1 }}>
        <Box sx={{ flex: "1 1 150px", minWidth: 0 }}>
          <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
            {name}
          </Typography>
          {details.length > 0 && (
            <Typography variant="caption" color="text.secondary" component="p" aria-live="polite">
              {details.join(" · ")}
            </Typography>
          )}
        </Box>
        {/* Los botones, juntos: si no caben al lado del nombre, bajan todos. */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, ml: { xs: -0.5, sm: "auto" } }}>
          {!status.plannedFor && (
            <Button size="small" disabled={!canPlan} aria-expanded={planning} onClick={() => setPlanning((current) => !current)} aria-label={t("contactos.ponerFechaCon", { nombre: name })}>
              {t("contactos.ponerFecha")}
            </Button>
          )}
          {!metToday && (
            <Button size="small" variant="outlined" color="secondary" onClick={onMet} aria-label={t("contactos.hemosQuedadoCon", { nombre: name })}>
              {t("contactos.hemosQuedado")}
            </Button>
          )}
          {metToday && onUndo && (
            <Button size="small" onClick={onUndo}>
              {t("contactos.deshacer")}
            </Button>
          )}
          <IconButton size="small" aria-label={t("contactos.borrar", { nombre: name })} onClick={onDelete}>
            <DeleteOutlinedIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>
      {planning && (
        <Box component="form" onSubmit={handlePlan} sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1, mt: 1 }}>
          <TextField
            type="date"
            size="small"
            label={t("ideasMomento.dia")}
            value={day}
            onChange={(changeEvent) => setDay(changeEvent.target.value)}
            slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: dayFromToday(0), max: dayFromToday(730) } }}
            sx={{ width: 170 }}
          />
          <Button type="submit" size="small" variant="contained" color="secondary" disabled={!day}>
            {t("contactos.apuntar")}
          </Button>
        </Box>
      )}
    </Box>
  );
}
