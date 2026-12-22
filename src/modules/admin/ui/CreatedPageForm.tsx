import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import { alpha } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import { LANDING_ICONS, type LandingIcon } from "@modules/categories/domain/landingIcons";
import { LANDING_ICON_COMPONENTS } from "@modules/categories/ui/categoryIcons";
import type { LandingContentDto } from "@modules/categories/ui/queries";
import { ADMIN_BLOCK_TITLE_SX, ADMIN_PANEL_SX } from "./adminStyles";
import { FileButton } from "./FileButton";
import { type HeroImages, MIN_HERO_WIDTH, cropHeroImages } from "./heroImages";

const CHATGPT_URL = "https://chatgpt.com/";

interface CreatedPageFormProps {
  name: string;
  description: string;
  page: LandingContentDto["page"];
  accept: string;
  busy: boolean;
  /** Sin imágenes nuevas, solo cambia el icono. */
  onPublish: (icon: LandingIcon, images?: HeroImages) => void;
  onRemove: () => void;
}

/**
 * ADM-06: la cabecera y el icono de una categoría creada desde administración, que le dan página.
 * La imagen la genera el autor en ChatGPT con el prompt que se copia aquí (la app no genera imágenes)
 * y no se publica sin ver los dos recortes y marcar que se ha revisado.
 */
export function CreatedPageForm({ name, description, page, accept, busy, onPublish, onRemove }: CreatedPageFormProps) {
  const { t } = useTranslation();
  const prompt = t("admin.paginas.nueva.prompt", { nombre: name, descripcion: description });
  const [copyFailed, setCopyFailed] = useState(false);
  const [images, setImages] = useState<(HeroImages & { desktopUrl: string; mobileUrl: string }) | undefined>();
  const [imageFailed, setImageFailed] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const [icon, setIcon] = useState<LandingIcon | null>(page?.icon ?? null);
  const preview = images ? { desktop: images.desktopUrl, mobile: images.mobileUrl } : page?.hero;
  const canPublish = icon !== null && (images ? reviewed : page !== undefined && icon !== page.icon);

  useEffect(() => {
    if (!images) return;
    return () => [images.desktopUrl, images.mobileUrl].forEach((url) => URL.revokeObjectURL(url));
  }, [images]);

  async function copyAndOpen() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopyFailed(false);
      window.open(CHATGPT_URL, "_blank", "noopener");
    } catch {
      setCopyFailed(true);
    }
  }

  async function choose(file: File) {
    setReviewed(false);
    try {
      const cropped = await cropHeroImages(file);
      setImages({ ...cropped, desktopUrl: URL.createObjectURL(cropped.desktop), mobileUrl: URL.createObjectURL(cropped.mobile) });
      setImageFailed(false);
    } catch {
      setImages(undefined);
      setImageFailed(true);
    }
  }

  return (
    <Box component="section" aria-labelledby="pagina-cabecera" sx={{ ...ADMIN_PANEL_SX, p: 2, display: "flex", flexDirection: "column", gap: 2.5 }}>
      <Box>
        <Typography id="pagina-cabecera" variant="subtitle1" component="h2" sx={ADMIN_BLOCK_TITLE_SX}>
          {t("admin.paginas.nueva.titulo")}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t(page ? "admin.paginas.nueva.publicada" : "admin.paginas.nueva.sinPagina")}
        </Typography>
        <Alert severity="info" sx={{ mt: 1.5 }}>
          {t("admin.paginas.nueva.queLleva")}
        </Alert>
      </Box>

      <Box>
        <Typography variant="subtitle2" component="h3">
          {t("admin.paginas.nueva.pasoPrompt")}
        </Typography>
        <Typography
          variant="body2"
          component="p"
          sx={{ my: 1, p: 1.5, maxHeight: 180, overflowY: "auto", borderLeft: 4, borderColor: "secondary.main", bgcolor: (theme) => alpha(theme.palette.secondary.main, 0.08), whiteSpace: "pre-wrap" }}
          tabIndex={0}
        >
          {prompt}
        </Typography>
        <Button size="small" variant="contained" color="secondary" startIcon={<ContentCopyOutlinedIcon />} onClick={() => void copyAndOpen()}>
          {t("admin.paginas.nueva.copiar")}
        </Button>
        {copyFailed && (
          <Alert severity="error" sx={{ mt: 1 }}>
            {t("admin.paginas.nueva.errorCopiar")}
          </Alert>
        )}
      </Box>

      <Box>
        <Typography variant="subtitle2" component="h3">
          {t("admin.paginas.nueva.pasoImagen")}
        </Typography>
        <Typography variant="caption" color="text.secondary" component="p" sx={{ mb: 1 }}>
          {t("admin.paginas.nueva.imagenAyuda", { ancho: MIN_HERO_WIDTH })}
        </Typography>
        <FileButton label={t("admin.paginas.nueva.elegirImagen")} accept={accept} disabled={busy} onFile={(file) => void choose(file)} />
        {imageFailed && (
          <Alert severity="error" sx={{ mt: 1 }}>
            {t("admin.paginas.nueva.errorImagen", { ancho: MIN_HERO_WIDTH })}
          </Alert>
        )}
        {preview && (
          <Box sx={{ mt: 1.5, display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "2fr 1fr" }, alignItems: "start", maxWidth: 900 }}>
            {(["desktop", "mobile"] as const).map((size) => (
              <Box key={size} component="figure" sx={{ m: 0 }}>
                <Box component="img" src={preview[size]} alt="" sx={{ display: "block", width: "100%", aspectRatio: "16 / 9", objectFit: "cover" }} />
                <Typography component="figcaption" variant="caption" color="text.secondary">
                  {t(`admin.paginas.nueva.${size === "desktop" ? "escritorio" : "movil"}`)}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
        {images && <FormControlLabel control={<Checkbox checked={reviewed} onChange={(changeEvent) => setReviewed(changeEvent.target.checked)} />} label={t("admin.paginas.nueva.revisada")} sx={{ mt: 1 }} />}
      </Box>

      <Box>
        <Typography id="pagina-icono" variant="subtitle2" component="h3" sx={{ mb: 1 }}>
          {t("admin.paginas.nueva.pasoIcono")}
        </Typography>
        <ToggleButtonGroup exclusive role="radiogroup" aria-labelledby="pagina-icono" color="secondary" value={icon} onChange={(_event, next: LandingIcon | null) => next && setIcon(next)} sx={{ flexWrap: "wrap", gap: 1 }}>
          {LANDING_ICONS.map((option) => {
            const Icon = LANDING_ICON_COMPONENTS[option];
            const label = t(`admin.paginas.nueva.iconos.${option}`);
            return (
              <ToggleButton
                key={option}
                value={option}
                role="radio"
                aria-checked={icon === option}
                aria-pressed={undefined}
                aria-label={label}
                title={label}
                sx={{
                  width: 48,
                  height: 48,
                  "&.MuiToggleButtonGroup-grouped": { m: 0, borderLeft: 1, borderColor: "divider", borderRadius: 0, bgcolor: "background.paper" },
                  "&.MuiToggleButtonGroup-grouped.Mui-selected": { borderColor: "secondary.main", bgcolor: "secondary.main", color: "common.white" },
                }}
              >
                <Icon />
              </ToggleButton>
            );
          })}
        </ToggleButtonGroup>
      </Box>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
        <Button variant="contained" color="secondary" disabled={busy || !canPublish} onClick={() => icon && onPublish(icon, images)}>
          {t(page ? "admin.paginas.nueva.guardar" : "admin.paginas.nueva.publicar")}
        </Button>
        {page && (
          <Button disabled={busy} onClick={onRemove}>
            {t("admin.paginas.nueva.quitar")}
          </Button>
        )}
      </Box>
    </Box>
  );
}
