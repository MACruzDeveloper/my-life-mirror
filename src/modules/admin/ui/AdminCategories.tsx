import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import WebOutlinedIcon from "@mui/icons-material/WebOutlined";
import UnarchiveOutlinedIcon from "@mui/icons-material/UnarchiveOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import ArchiveOutlinedIcon from "@mui/icons-material/ArchiveOutlined";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { ADMIN_BLOCK_TITLE_SX, ADMIN_PANEL_SX, ADMIN_TABLE_HEAD_SX } from "./adminStyles";
import { useTranslation } from "react-i18next";
import { apiErrorMessage } from "@shared/ui/api/apiErrorMessage";
import { getJson, HttpError } from "@shared/ui/api/getJson";
import { DEFAULT_LOCALE, isSupportedLocale, SUPPORTED_LOCALES, type Locale } from "@shared/domain/locales";
import { CATEGORIES_KEY, useCategoryLabelsQuery } from "@modules/categories/ui/queries";
import { ASSESSMENTS_KEY } from "@modules/assessments/ui/queries";
import { PageLoader } from "@shared/ui/components/PageLoader";

interface CategoryTextDto {
  name: string;
  description: string;
}

interface CatalogDto {
  id: string;
  key?: string;
  translations: Partial<Record<Locale, CategoryTextDto>>;
  isSensitiveData: boolean;
  retiredAt?: string;
  /** Personas que la usan, sin contar a quien mira. */
  users?: number;
}

interface NewCategoryForm {
  translations: Record<Locale, CategoryTextDto>;
  isSensitiveData: boolean;
}

const emptyForm = (): NewCategoryForm => ({
  translations: Object.fromEntries(SUPPORTED_LOCALES.map((locale) => [locale, { name: "", description: "" }])) as Record<Locale, CategoryTextDto>,
  isSensitiveData: false,
});
const ADMIN_CATALOG_KEY = ["admin", "catalog"] as const;
const MAX_NAME_LENGTH = 60;
const MAX_DESCRIPTION_LENGTH = 200;

const sendJson = (method: "POST" | "DELETE", body: unknown) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

/**
 * Gestión del catálogo de categorías (ADM-02): añadir, retirar y, si
 * nadie la usa, eliminar una creada aquí. Una categoría
 * nueva se crea con nombre y descripción en **cada idioma soportado** (RNF-10):
 * el formulario y la tabla se generan a partir de `SUPPORTED_LOCALES`, así que
 * añadir un idioma añade sus campos sin tocar este componente. Solo refleja lo
 * que responde la API — el permiso lo decide el servidor.
 */
export function AdminCategories({ onCreatePage }: { onCreatePage: (catalogId: string) => void }) {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const catalog = useQuery({ queryKey: ADMIN_CATALOG_KEY, queryFn: ({ signal }) => getJson<CatalogDto[]>("/api/admin/categories", signal) });
  const labels = useCategoryLabelsQuery();
  const [form, setForm] = useState<NewCategoryForm>(emptyForm);
  const [added, setAdded] = useState<{ id: string; name: string } | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | undefined>();
  const [categoryToRetire, setCategoryToRetire] = useState<CatalogDto | null>(null);

  const [showRetired, setShowRetired] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<CatalogDto | null>(null);

  const categoriesWithPage = new Set((Array.isArray(labels.data) ? labels.data : []).filter((label) => label.page).map((label) => label.catalogId));
  const interfaceLocale: Locale = isSupportedLocale(i18n.language) ? i18n.language : DEFAULT_LOCALE;
  const languageName = (locale: Locale) => t(`idiomas.${locale}`);
  const isFormComplete = SUPPORTED_LOCALES.every((locale) => form.translations[locale].name.trim() && form.translations[locale].description.trim());
  const textIn = (category: CatalogDto, locale: Locale) => category.translations[locale] ?? category.translations[DEFAULT_LOCALE];

  function updateText(locale: Locale, field: keyof CategoryTextDto, value: string) {
    setForm((current) => ({ ...current, translations: { ...current.translations, [locale]: { ...current.translations[locale], [field]: value } } }));
  }

  /** Añadir/retirar cambia el catálogo y lo que ven los usuarios (la caché de esta misma sesión incluida). */
  async function refresh() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ADMIN_CATALOG_KEY }),
      queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY }),
      queryClient.invalidateQueries({ queryKey: ASSESSMENTS_KEY }),
    ]);
  }

  async function addCategory(event: React.FormEvent) {
    event.preventDefault();
    setIsSubmitting(true);
    setActionError(undefined);
    setAdded(undefined);
    try {
      const response = await fetch("/api/admin/categories", sendJson("POST", form));
      if (!response.ok) {
        const data = await response.json();
        setActionError(apiErrorMessage(t, data, t("admin.errorGuardar"), { CONFLICT: t("admin.errorNombreRepetido"), VALIDATION_ERROR: t("admin.errorDatos") }));
        return;
      }
      const { id } = (await response.json()) as { id: string };
      setAdded({ id, name: form.translations[interfaceLocale].name.trim() });
      setForm(emptyForm());
      await refresh();
    } catch {
      setActionError(t("admin.errorGuardar"));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function confirmRetirement() {
    if (!categoryToRetire) return;
    const category = categoryToRetire;
    setCategoryToRetire(null);
    setActionError(undefined);
    try {
      const response = await fetch("/api/admin/categories/retire", sendJson("POST", { categoryId: category.id }));
      if (!response.ok) {
        const data = await response.json();
        setActionError(apiErrorMessage(t, data, t("admin.errorGuardar")));
        return;
      }
      await refresh();
    } catch {
      setActionError(t("admin.errorGuardar"));
    }
  }

  /** Vuelve al catálogo; cada persona la vuelve a ver, sin activar y con su historial. */
  async function restore(id: string) {
    setActionError(undefined);
    try {
      const response = await fetch("/api/admin/categories/retire", sendJson("DELETE", { categoryId: id }));
      if (!response.ok) setActionError(t("admin.errorGuardar"));
      await refresh();
    } catch {
      setActionError(t("admin.errorGuardar"));
    }
  }

  async function confirmDeletion() {
    if (!categoryToDelete) return;
    const { id } = categoryToDelete;
    setCategoryToDelete(null);
    setActionError(undefined);
    try {
      const response = await fetch("/api/admin/categories", sendJson("DELETE", { categoryId: id }));
      // 409: alguien ha empezado a usarla mientras tanto; la lista recargada lo enseña.
      if (!response.ok) setActionError(t(response.status === 409 ? "admin.eliminarEnUso" : "admin.errorGuardar"));
      else if (added?.id === id) setAdded(undefined);
      await refresh();
    } catch {
      setActionError(t("admin.errorGuardar"));
    }
  }

  const current = (catalog.data ?? []).filter((category) => !category.retiredAt);
  const retired = (catalog.data ?? []).filter((category) => category.retiredAt);

  function renderTable(list: CatalogDto[]) {
    return (
        <TableContainer sx={ADMIN_PANEL_SX}>
          <Table size="small">
            <TableHead sx={ADMIN_TABLE_HEAD_SX}>
              <TableRow>
                {SUPPORTED_LOCALES.map((locale) => (
                  <TableCell key={locale}>{t("admin.nombreEnIdioma", { idioma: languageName(locale) })}</TableCell>
                ))}
                <TableCell>{t("admin.descripcion")}</TableCell>
                <TableCell>{t("admin.estado")}</TableCell>
                <TableCell align="center">{t("admin.acciones")}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {list.map((category) => (
                <TableRow key={category.id} sx={category.retiredAt ? { opacity: 0.6 } : undefined}>
                  {SUPPORTED_LOCALES.map((locale, index) => (
                    <TableCell key={locale} lang={locale}>
                      {category.translations[locale]?.name ?? "—"}
                      {index === 0 && category.isSensitiveData && <Chip size="small" label={t("admin.sensible")} sx={{ ml: 0.5 }} />}
                    </TableCell>
                  ))}
                  <TableCell>{textIn(category, interfaceLocale)?.description}</TableCell>
                  <TableCell>
                    {category.retiredAt ? t("admin.retirada") : t("admin.vigente")}
                    {!category.key && (category.users ?? 0) > 0 && (
                      <Typography variant="caption" color="text.secondary" component="p">
                        {t("admin.enUso", { count: category.users })}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell align="center">
                    <CategoryActions
                      name={textIn(category, interfaceLocale)?.name ?? ""}
                      hasPage={categoriesWithPage.has(category.id)}
                      // ADM-06: solo las creadas aquí; las estándar traen su página en la app.
                      onPage={!category.key && !category.retiredAt ? () => onCreatePage(category.id) : undefined}
                      onRetire={category.retiredAt ? undefined : () => setCategoryToRetire(category)}
                      onRestore={category.retiredAt ? () => void restore(category.id) : undefined}
                      onDelete={!category.key && category.users === 0 ? () => setCategoryToDelete(category) : undefined}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
    );
  }

  if (catalog.isPending) {
    return (
      <PageLoader />
    );
  }
  if (catalog.error instanceof HttpError && catalog.error.status === 403) return <Alert severity="warning">{t("admin.sinPermiso")}</Alert>;
  if (catalog.isError) return <Alert severity="error">{t("admin.errorCarga")}</Alert>;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <Box>
        <Typography variant="subtitle1" component="h2" sx={ADMIN_BLOCK_TITLE_SX}>
          {t("admin.catalogoTitulo")}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t("admin.catalogoAyuda")}
        </Typography>
      </Box>
      {actionError && <Alert severity="error">{actionError}</Alert>}

      {renderTable(current)}
      {/* Las retiradas, aparte y plegadas: se pueden recuperar y, si son de aquí y nadie las usa, eliminar. */}
      {retired.length > 0 && (
        <Box>
          <Button size="small" aria-expanded={showRetired} onClick={() => setShowRetired((open) => !open)} endIcon={showRetired ? <ExpandLessIcon /> : <ExpandMoreIcon />}>
            {t(showRetired ? "admin.ocultarRetiradas" : "admin.verRetiradas", { count: retired.length })}
          </Button>
          {showRetired && <Box sx={{ mt: 1 }}>{renderTable(retired)}</Box>}
        </Box>
      )}

      <Box component="form" onSubmit={addCategory} sx={{ ...ADMIN_PANEL_SX, p: 2, display: "flex", flexDirection: "column", gap: 2 }}>
        <Box>
          <Typography variant="subtitle1" component="h2" sx={ADMIN_BLOCK_TITLE_SX}>
            {t("admin.anadirTitulo")}
          </Typography>
          {/* Hasta que se publica su página (ADM-06), la tarjeta sale en Categorías como "Próximamente". */}
          <Typography variant="body2" color="text.secondary">
            {t("admin.anadirPagina")}
          </Typography>
        </Box>
        {/* Una fila por idioma: el nombre (corto, un cuarto) y la descripción (el resto); apilados en móvil. */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {SUPPORTED_LOCALES.map((locale) => (
            <Box key={locale} sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "minmax(0, 1fr) minmax(0, 3fr)" }, alignItems: "start" }}>
              <TextField
                label={t("admin.nombreEnIdioma", { idioma: languageName(locale) })}
                value={form.translations[locale].name}
                onChange={(event) => updateText(locale, "name", event.target.value)}
                slotProps={{ htmlInput: { maxLength: MAX_NAME_LENGTH, lang: locale } }}
                required
                size="small"
              />
              <TextField
                label={t("admin.descripcionEnIdioma", { idioma: languageName(locale) })}
                value={form.translations[locale].description}
                onChange={(event) => updateText(locale, "description", event.target.value)}
                slotProps={{ htmlInput: { maxLength: MAX_DESCRIPTION_LENGTH, lang: locale } }}
                required
                size="small"
                multiline
              />
            </Box>
          ))}
        </Box>
        <FormControlLabel
          control={<Checkbox checked={form.isSensitiveData} onChange={(event) => setForm((current) => ({ ...current, isSensitiveData: event.target.checked }))} />}
          label={t("admin.anadirDatosSensibles")}
        />
        {added && (
          <Alert
            severity="success"
            role="status"
            action={
              <Button variant="contained" color="secondary" size="small" startIcon={<WebOutlinedIcon />} onClick={() => onCreatePage(added.id)}>
                {t("admin.crearPagina")}
              </Button>
            }
          >
            {t("admin.anadida", { nombre: added.name })}
          </Alert>
        )}
        <Box>
          <Button type="submit" variant="contained" disabled={isSubmitting || !isFormComplete}>
            {isSubmitting ? t("admin.anadiendo") : t("admin.anadir")}
          </Button>
        </Box>
      </Box>

      <Dialog open={categoryToRetire !== null} onClose={() => setCategoryToRetire(null)}>
        <DialogTitle>{t("admin.retirarTitulo", { nombre: categoryToRetire ? (textIn(categoryToRetire, interfaceLocale)?.name ?? "") : "" })}</DialogTitle>
        <DialogContent>
          <DialogContentText>{t("admin.retirarTexto")}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCategoryToRetire(null)}>{t("admin.cancelar")}</Button>
          <Button onClick={() => void confirmRetirement()} color="warning" variant="contained">
            {t("admin.retirarConfirmar")}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={categoryToDelete !== null} onClose={() => setCategoryToDelete(null)}>
        <DialogTitle>{t("admin.eliminarTitulo", { nombre: categoryToDelete ? (textIn(categoryToDelete, interfaceLocale)?.name ?? "") : "" })}</DialogTitle>
        <DialogContent>
          <DialogContentText>{t("admin.eliminarTexto")}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCategoryToDelete(null)}>{t("admin.cancelar")}</Button>
          <Button onClick={() => void confirmDeletion()} color="error" variant="contained">
            {t("admin.eliminarConfirmar")}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

interface CategoryActionsProps {
  name: string;
  hasPage: boolean;
  /** Sin una acción, no se ofrece; su hueco se queda, para que los iconos estén en columna en todas las filas. */
  onPage?: () => void;
  onRetire?: () => void;
  onRestore?: () => void;
  onDelete?: () => void;
}

function CategoryActions({ name, hasPage, onPage, onRetire, onRestore, onDelete }: CategoryActionsProps) {
  const { t } = useTranslation();
  const pageTitle = t(hasPage ? "admin.editarPagina" : "admin.crearPagina");
  // El title, corto; el nombre accesible lleva además la categoría.
  const actions = [
    { key: "page", onClick: onPage, title: pageTitle, label: t("admin.paginaDe", { accion: pageTitle, nombre: name }), color: "secondary" as const, Icon: WebOutlinedIcon },
    onRestore
      ? { key: "retire", onClick: onRestore, title: t("admin.recuperar"), label: t("admin.recuperarCategoria", { nombre: name }), color: "secondary" as const, Icon: UnarchiveOutlinedIcon }
      : { key: "retire", onClick: onRetire, title: t("admin.retirar"), label: t("admin.retirarCategoria", { nombre: name }), color: "warning" as const, Icon: ArchiveOutlinedIcon },
    { key: "delete", onClick: onDelete, title: t("admin.eliminar"), label: t("admin.eliminarCategoria", { nombre: name }), color: "error" as const, Icon: DeleteOutlineIcon },
  ];
  return (
    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
      {actions.map(({ key, onClick, title, label, color, Icon }) => (
        <Box key={key} sx={{ width: 30, flexShrink: 0 }}>
          {onClick && (
            <Tooltip title={title}>
              <IconButton size="small" color={color} onClick={onClick} aria-label={label}>
                <Icon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      ))}
    </Box>
  );
}
