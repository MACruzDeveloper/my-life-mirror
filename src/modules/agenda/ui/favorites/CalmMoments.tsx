import { useState } from "react";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Skeleton from "@mui/material/Skeleton";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import { useTranslation } from "react-i18next";
import { MAX_FAVORITE_NAME_LENGTH, PRACTICE_FREQUENCIES } from "@modules/agenda/domain/Favorite";
import { dayFromToday, formatDay } from "@modules/recommendations/ui/planDates";
import { type FavoriteDto, useFavoriteActions, useFavorites } from "../favoriteQueries";
import { useDoneToday } from "./useDoneToday";

/** Lo que se propone al escribir (`momentosCalma.opciones.*`); se puede poner cualquier otra cosa. */
const SUGGESTIONS = ["meditation", "yoga", "breathing", "silence", "nature", "gratitude"] as const;

/**
 * RF-49 (Espiritualidad): las prácticas que le sientan bien a la persona y cada
 * cuánto le apetecen. "Hecho hoy" apunta el día, y se puede deshacer. Sin
 * recordatorios, rachas ni cuentas de días: no es una obligación (RN-04).
 */
export function CalmMoments({ categoryKey }: { categoryKey: string }) {
  const { t } = useTranslation();
  const favorites = useFavorites();
  const actions = useFavoriteActions();
  const doneToday = useDoneToday();
  const [name, setName] = useState("");
  const [everyDays, setEveryDays] = useState("");
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const practices = (Array.isArray(favorites.data) ? favorites.data : []).filter((favorite) => favorite.kind === "practice" && favorite.categoryKey === categoryKey);

  async function handleSubmit(submitEvent: React.FormEvent) {
    submitEvent.preventDefault();
    if (!name.trim()) return;
    setSending(true);
    const frequency = PRACTICE_FREQUENCIES.find((option) => String(option) === everyDays);
    const added = await actions.addFavorite({ categoryKey, kind: "practice", name: name.trim(), ...(frequency ? { everyDays: frequency } : {}) });
    setSending(false);
    setFailed(!added);
    if (added) {
      setName("");
      setEveryDays("");
    }
  }

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "2fr 3fr" }, gap: 3, p: 2.5, border: 1, borderColor: "divider", bgcolor: "background.paper" }}>
      <Box component="form" onSubmit={handleSubmit} aria-label={t("momentosCalma.anadirTitulo")} sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
        <Typography variant="subtitle2" component="h3">
          {t("momentosCalma.anadirTitulo")}
        </Typography>
        <Autocomplete
          freeSolo
          options={SUGGESTIONS.map((option) => t(`momentosCalma.opciones.${option}`))}
          inputValue={name}
          onInputChange={(_, value) => setName(value.slice(0, MAX_FAVORITE_NAME_LENGTH))}
          renderInput={(params) => <TextField {...params} label={t("momentosCalma.nombre")} placeholder={t("momentosCalma.ejemplo")} size="small" required />}
        />
        <TextField select label={t("momentosCalma.frecuencia")} value={everyDays} onChange={(changeEvent) => setEveryDays(changeEvent.target.value)} size="small" helperText={t("momentosCalma.frecuenciaAyuda")}>
          <MenuItem value="">{t("contactos.sinFrecuencia")}</MenuItem>
          {PRACTICE_FREQUENCIES.map((option) => (
            <MenuItem key={option} value={String(option)}>
              {t(`momentosCalma.frecuencias.${option}`)}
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
          {t("momentosCalma.privado")}
        </Typography>
      </Box>
      {favorites.isPending ? (
        <Skeleton variant="rectangular" height={120} aria-hidden />
      ) : practices.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {t("momentosCalma.ninguno")}
        </Typography>
      ) : (
        <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column", gap: 1.5 }}>
          {practices.map((practice) => (
            <PracticeRow
              key={practice.id}
              practice={practice}
              onDone={() => void doneToday.mark(practice).then((saved) => setFailed(!saved))}
              onUndo={doneToday.canUndo(practice.id) ? () => void doneToday.undo().then((saved) => setFailed(!saved)) : undefined}
              onDelete={() => void actions.deleteFavorite(practice.id).then((deleted) => setFailed(!deleted))}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}

function PracticeRow({ practice: { name, everyDays, lastMetOn }, onDone, onUndo, onDelete }: { practice: FavoriteDto; onDone: () => void; onUndo?: () => void; onDelete: () => void }) {
  const { t, i18n } = useTranslation();
  const isDoneToday = lastMetOn === dayFromToday(0);
  const details = [
    everyDays && t(`momentosCalma.frecuencias.${everyDays}`),
    lastMetOn && (isDoneToday ? t("momentosCalma.hoy") : t("momentosCalma.ultimaVez", { fecha: formatDay(lastMetOn, i18n.language) })),
  ].filter(Boolean);
  return (
    <Box component="li" sx={{ borderLeft: 3, borderColor: "secondary.main", pl: 1.5, display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 1 }}>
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
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        {!isDoneToday && (
          <Button size="small" variant="outlined" color="secondary" onClick={onDone} aria-label={t("momentosCalma.hechoHoyDe", { nombre: name })}>
            {t("momentosCalma.hechoHoy")}
          </Button>
        )}
        {isDoneToday && onUndo && (
          <Button size="small" onClick={onUndo}>
            {t("contactos.deshacer")}
          </Button>
        )}
        <IconButton size="small" aria-label={t("contactos.borrar", { nombre: name })} onClick={onDelete}>
          <DeleteOutlinedIcon fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  );
}
