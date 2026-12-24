import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { LANDING_FILE_TYPES, MAX_LANDING_FILE_BYTES, MAX_LANDING_PHRASE_LENGTH } from "@modules/categories/domain/LandingContent";
import { CATEGORY_MEDIA, CATEGORY_SONGS, type CategoryMedia } from "@modules/categories/ui/categoryMedia";
import type { LandingIcon } from "@modules/categories/domain/landingIcons";
import { useCategoryLabel } from "@modules/categories/ui/categoryLabels";
import { hasCategoryPage } from "@modules/categories/ui/categoryPages";
import { CATEGORY_LABELS_KEY, LANDING_CONTENT_KEY, type LandingContentDto, useCategoryLabelsQuery } from "@modules/categories/ui/queries";
import { SUPPORTED_LOCALES } from "@shared/domain/locales";
import { getJson } from "@shared/ui/api/getJson";
import { ADMIN_BLOCK_TITLE_SX, ADMIN_PANEL_SX } from "./adminStyles";
import { CreatedPageForm } from "./CreatedPageForm";
import { AdminVideos } from "./AdminVideos";
import { FileButton } from "./FileButton";
import type { HeroImages } from "./heroImages";
import { uploadLandingFile } from "./uploadLandingFile";

const ADMIN_LANDINGS_KEY = ["admin", "landings"] as const;
const acceptOf = (...kinds: string[]) =>
  Object.entries(LANDING_FILE_TYPES)
    .filter(([, type]) => kinds.includes(type.kind))
    .map(([contentType]) => contentType)
    .join(",");
/** Algunos navegadores llaman `audio/x-m4a` a un m4a. */
const contentTypeOf = (file: File) => (file.type === "audio/x-m4a" ? "audio/mp4" : file.type);

type Change = { page?: { heroPath?: string; heroMobilePath?: string; icon: LandingIcon } | null; mediaPath?: string | null; songPath?: string | null; phrases?: Record<string, string> };

/**
 * ADM-05: el contenido de cada página de categoría: el vídeo o la imagen a todo
 * lo ancho, su frase y la canción. Se ve lo que hay ahora; al subir otro archivo
 * se usa al momento, y siempre se puede volver al de la app. En las categorías
 * creadas desde administración, antes que nada, su cabecera y su icono (ADM-06). Solo refleja lo que
 * responde la API: el permiso lo decide el servidor.
 */
export function AdminLandings({ initialCategoryKey = "vidaSocial" }: { initialCategoryKey?: string }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const contents = useQuery({ queryKey: ADMIN_LANDINGS_KEY, queryFn: ({ signal }) => getJson<LandingContentDto[]>("/api/admin/landings", signal) });
  const labels = useCategoryLabelsQuery();
  const { categoryLabel } = useCategoryLabel();
  const [categoryKey, setCategoryKey] = useState(initialCategoryKey);
  const [status, setStatus] = useState<{ kind: "busy" | "saved" | "error"; text: string }>();

  const pages = (Array.isArray(labels.data) ? labels.data : []).flatMap((entry) => {
    const { name, description } = categoryLabel(entry.catalogId);
    if (hasCategoryPage(entry.key)) return [{ key: entry.key as string, name, description, created: false }];
    return entry.key || entry.retired ? [] : [{ key: entry.catalogId, name, description, created: true }];
  });
  const selected = pages.find((page) => page.key === categoryKey);
  if (contents.isPending || labels.isPending) return <CircularProgress size={24} />;
  if (contents.isError) return <Alert severity="error">{t("admin.sinPermiso")}</Alert>;
  // Una categoría recién creada puede no estar todavía en la lista guardada: llega enseguida.
  if (!selected) return labels.isFetching ? <CircularProgress size={24} /> : null;

  const content = (Array.isArray(contents.data) ? contents.data : []).find((candidate) => candidate.categoryKey === categoryKey);
  // Las creadas desde administración no traen nada en la app.
  const appMedia = hasCategoryPage(categoryKey) ? CATEGORY_MEDIA[categoryKey] : undefined;
  const appSong = hasCategoryPage(categoryKey) ? CATEGORY_SONGS[categoryKey] : undefined;
  const media: CategoryMedia | undefined = content?.media ?? appMedia;
  const song = content?.songUrl ?? appSong;
  const busy = status?.kind === "busy";

  async function save(change: Change) {
    const response = await fetch("/api/admin/landings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ categoryKey, ...change }) }).catch(() => undefined);
    if (!response?.ok) return setStatus({ kind: "error", text: t(response?.status === 403 ? "admin.sinPermiso" : "admin.paginas.error") });
    const saved = (await response.json()) as LandingContentDto;
    queryClient.setQueryData<LandingContentDto[]>(ADMIN_LANDINGS_KEY, (current) => [...(current ?? []).filter((candidate) => candidate.categoryKey !== saved.categoryKey), saved]);
    void queryClient.invalidateQueries({ queryKey: LANDING_CONTENT_KEY });
    // Tener página, y su icono, se ve en las tarjetas y en la entrevista.
    if (change.page !== undefined) void queryClient.invalidateQueries({ queryKey: CATEGORY_LABELS_KEY });
    setStatus({ kind: "saved", text: t(change.page === null ? "admin.paginas.nueva.quitada" : "admin.paginas.guardado") });
  }

  async function upload(field: "mediaPath" | "songPath", file: File) {
    if (file.size > MAX_LANDING_FILE_BYTES) return setStatus({ kind: "error", text: t("admin.paginas.errorArchivo") });
    setStatus({ kind: "busy", text: t("admin.paginas.subiendo") });
    try {
      await save({ [field]: await uploadLandingFile(categoryKey, file, contentTypeOf(file)) });
    } catch {
      setStatus({ kind: "error", text: t("admin.paginas.errorArchivo") });
    }
  }

  /** ADM-06: las dos imágenes ya recortadas y el icono, juntos. */
  async function publish(icon: LandingIcon, images?: HeroImages) {
    setStatus({ kind: "busy", text: t("admin.paginas.subiendo") });
    try {
      const paths = images && { heroPath: await uploadLandingFile(categoryKey, images.desktop, images.desktop.type), heroMobilePath: await uploadLandingFile(categoryKey, images.mobile, images.mobile.type) };
      await save({ page: { ...paths, icon } });
    } catch {
      setStatus({ kind: "error", text: t("admin.paginas.errorArchivo") });
    }
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <Typography variant="body2" color="text.secondary">
        {t("admin.paginas.intro")} {t("admin.paginas.derechos")}
      </Typography>
      <TextField
        select
        label={t("admin.paginas.categoria")}
        size="small"
        value={categoryKey}
        disabled={busy}
        onChange={(changeEvent) => {
          setCategoryKey(changeEvent.target.value);
          setStatus(undefined);
        }}
        sx={{ width: { xs: "100%", sm: 280 } }}
      >
        {pages.map((page) => (
          <MenuItem key={page.key} value={page.key}>
            {page.name}
            {page.created && !(contents.data ?? []).some((candidate) => candidate.categoryKey === page.key && candidate.page) && ` (${t("admin.paginas.nueva.sinPaginaCorto")})`}
          </MenuItem>
        ))}
      </TextField>
      {status && (
        <Alert severity={status.kind === "error" ? "error" : status.kind === "saved" ? "success" : "info"} role={status.kind === "error" ? "alert" : "status"}>
          {status.text}
        </Alert>
      )}

      {selected.created && (
        // Con `key`: al cambiar de página o al publicar, el formulario parte de lo guardado.
        <CreatedPageForm
          key={`${categoryKey}-${JSON.stringify(content?.page ?? null)}`}
          name={selected.name}
          description={selected.description}
          page={content?.page}
          accept={acceptOf("image")}
          busy={busy}
          onPublish={(icon, images) => void publish(icon, images)}
          onRemove={() => void save({ page: null })}
        />
      )}

      {/* Sin página todavía, lo demás no tiene dónde verse. */}
      {(!selected.created || content?.page) && (
        <>
          <Box component="section" aria-labelledby="pagina-bloque" sx={{ ...ADMIN_PANEL_SX, p: 2 }}>
            <Typography id="pagina-bloque" variant="subtitle1" component="h2" sx={ADMIN_BLOCK_TITLE_SX}>
              {t("admin.paginas.bloque")}
            </Typography>
            {media?.kind === "video" && (
              <Box
                component="video"
                key={media.url}
                src={media.url}
                poster={media.poster}
                controls
                muted
                playsInline
                preload="metadata"
                sx={{ display: "block", width: "100%", maxWidth: 640, aspectRatio: "32 / 15", objectFit: "cover", bgcolor: "primary.main" }}
              />
            )}
            {media?.kind === "image" && <Box component="img" src={media.url} alt="" sx={{ display: "block", width: "100%", maxWidth: 640, aspectRatio: "32 / 15", objectFit: "cover" }} />}
            <FileActions
              status={content?.media ? undefined : t(media ? "admin.paginas.deLaAppBloque" : "admin.paginas.ninguno")}
              help={t("admin.paginas.bloqueAyuda")}
              uploadLabel={t("admin.paginas.subirBloque")}
              accept={acceptOf("video", "image")}
              resetLabel={t(appMedia ? "admin.paginas.volver" : "admin.paginas.quitar")}
              disabled={busy}
              onFile={(file) => void upload("mediaPath", file)}
              onReset={content?.media && (() => void save({ mediaPath: null }))}
            />
            {/* Con `key`: al cambiar de página (o al guardar), el formulario parte de lo guardado. */}
            <PhraseForm key={`${categoryKey}-${JSON.stringify(content?.phrases ?? {})}`} categoryKey={categoryKey} phrases={content?.phrases ?? {}} disabled={busy} onSave={(phrases) => void save({ phrases })} />
          </Box>

          <Box component="section" aria-labelledby="pagina-cancion" sx={{ ...ADMIN_PANEL_SX, p: 2 }}>
            <Typography id="pagina-cancion" variant="subtitle1" component="h2" sx={ADMIN_BLOCK_TITLE_SX}>
              {t("admin.paginas.cancion")}
            </Typography>
            {song && <Box component="audio" key={song} src={song} controls preload="none" sx={{ display: "block", width: "100%", maxWidth: 480 }} />}
            <FileActions
              status={content?.songUrl ? undefined : t(song ? "admin.paginas.deLaApp" : "admin.paginas.ninguna")}
              help={t("admin.paginas.cancionAyuda")}
              uploadLabel={t("admin.paginas.subirCancion")}
              accept={`${acceptOf("song")},audio/x-m4a`}
              resetLabel={t(appSong ? "admin.paginas.volverCancion" : "admin.paginas.quitar")}
              disabled={busy}
              onFile={(file) => void upload("songPath", file)}
              onReset={content?.songUrl ? () => void save({ songPath: null }) : undefined}
            />
          </Box>
        </>
      )}
      {/* Los vídeos y podcasts, también antes de publicar la página: se ven en ella en cuanto existe. */}
      <AdminVideos categoryKey={categoryKey} />
    </Box>
  );
}

interface FileActionsProps {
  /** Si es el de la app o no hay ninguno. */
  status?: string;
  help: string;
  uploadLabel: string;
  accept: string;
  resetLabel: string;
  disabled: boolean;
  onFile: (file: File) => void;
  /** Solo si hay uno subido. */
  onReset?: () => void;
}

function FileActions({ status, help, uploadLabel, accept, resetLabel, disabled, onFile, onReset }: FileActionsProps) {
  return (
    <>
      <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1 }}>
        {status} {help}
      </Typography>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1.5 }}>
        <FileButton label={uploadLabel} accept={accept} disabled={disabled} onFile={onFile} />
        {onReset && (
          <Button size="small" disabled={disabled} onClick={onReset}>
            {resetLabel}
          </Button>
        )}
      </Box>
    </>
  );
}

function PhraseForm({ categoryKey, phrases, disabled, onSave }: { categoryKey: string; phrases: LandingContentDto["phrases"]; disabled: boolean; onSave: (phrases: Record<string, string>) => void }) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<Record<string, string>>(phrases);
  return (
    <Box
      component="form"
      aria-label={t("admin.paginas.frase")}
      onSubmit={(submitEvent) => {
        submitEvent.preventDefault();
        onSave(draft);
      }}
      sx={{ mt: 3, display: "flex", flexDirection: "column", gap: 1.5, maxWidth: 640 }}
    >
      {SUPPORTED_LOCALES.map((locale) => (
        <TextField
          key={locale}
          label={t("admin.paginas.fraseEn", { idioma: t(`idiomas.${locale}`) })}
          // La de la app, en gris, en su idioma.
          placeholder={t(`mediaCategoria.frases.${categoryKey}`, { lng: locale, defaultValue: "" })}
          size="small"
          value={draft[locale] ?? ""}
          onChange={(changeEvent) => setDraft((current) => ({ ...current, [locale]: changeEvent.target.value }))}
          slotProps={{ htmlInput: { maxLength: MAX_LANDING_PHRASE_LENGTH, lang: locale }, inputLabel: { shrink: true } }}
        />
      ))}
      <Typography variant="caption" color="text.secondary">
        {t("admin.paginas.fraseAyuda")}
      </Typography>
      <Button type="submit" size="small" variant="outlined" color="secondary" disabled={disabled} sx={{ alignSelf: "flex-start" }}>
        {t("admin.paginas.guardarFrase")}
      </Button>
    </Box>
  );
}
