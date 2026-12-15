import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import EventOutlinedIcon from "@mui/icons-material/EventOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import { useTranslation } from "react-i18next";
import { MAX_FAVORITE_NAME_LENGTH } from "@modules/agenda/domain/Favorite";
import { useFavoriteActions, useFavorites } from "../favoriteQueries";

type Kind = "place" | "plan";
const ICONS = { place: PlaceOutlinedIcon, plan: EventOutlinedIcon };

/** RF-49: los sitios y planes favoritos de una categoría, dentro de "Lo que te ayuda y lo que te cuesta". Privados, como los contactos. */
export function PlacesAndPlans({ categoryKey }: { categoryKey: string }) {
  const { t } = useTranslation();
  const favorites = useFavorites();
  const actions = useFavoriteActions();
  const [kind, setKind] = useState<Kind>("place");
  const [name, setName] = useState("");
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const list = (Array.isArray(favorites.data) ? favorites.data : []).flatMap((favorite) => ((favorite.kind === "place" || favorite.kind === "plan") && favorite.categoryKey === categoryKey ? [{ ...favorite, kind: favorite.kind }] : []));

  async function handleSubmit(submitEvent: React.FormEvent) {
    submitEvent.preventDefault();
    if (!name.trim()) return;
    setSending(true);
    const added = await actions.addFavorite({ categoryKey, kind, name: name.trim() });
    setSending(false);
    setFailed(!added);
    if (added) setName("");
  }

  return (
    <>
      <Typography variant="subtitle2" component="h3" gutterBottom>
        {t("sitiosPlanes.titulo")}
      </Typography>
      {list.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {t("sitiosPlanes.ninguno")}
        </Typography>
      ) : (
        <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexWrap: "wrap", gap: 1 }}>
          {list.map((favorite) => {
            const Icon = ICONS[favorite.kind];
            return (
              <Box component="li" key={favorite.id} sx={{ display: "flex", alignItems: "center", gap: 0.75, pl: 1, maxWidth: "100%", border: 1, borderColor: "divider" }}>
                <Icon fontSize="small" color="action" aria-hidden />
                <Typography variant="body2" sx={{ overflowWrap: "anywhere", minWidth: 0 }}>
                  {favorite.name}
                </Typography>
                <IconButton size="small" aria-label={t("contactos.borrar", { nombre: favorite.name })} onClick={() => void actions.deleteFavorite(favorite.id).then((deleted) => setFailed(!deleted))}>
                  <DeleteOutlinedIcon fontSize="small" />
                </IconButton>
              </Box>
            );
          })}
        </Box>
      )}
      <Box component="form" onSubmit={handleSubmit} aria-label={t("sitiosPlanes.anadirTitulo")} sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5, mt: 2 }}>
        <TextField select label={t("sitiosPlanes.tipo")} value={kind} onChange={(changeEvent) => setKind(changeEvent.target.value as Kind)} size="small" sx={{ width: 110 }}>
          {(["place", "plan"] as const).map((option) => (
            <MenuItem key={option} value={option}>
              {t(`sitiosPlanes.tipos.${option}`)}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label={t("contactos.nombre")}
          placeholder={t(`sitiosPlanes.ejemplos.${categoryKey}.${kind}`)}
          value={name}
          onChange={(changeEvent) => setName(changeEvent.target.value)}
          size="small"
          required
          autoComplete="off"
          slotProps={{ htmlInput: { maxLength: MAX_FAVORITE_NAME_LENGTH } }}
          sx={{ flex: "1 1 180px", maxWidth: 320 }}
        />
        <Button type="submit" variant="outlined" color="secondary" disabled={sending || favorites.isPending}>
          {t("contactos.anadir")}
        </Button>
      </Box>
      {failed && (
        <Typography variant="body2" color="error" role="alert" sx={{ mt: 1 }}>
          {t("contactos.error")}
        </Typography>
      )}
    </>
  );
}
