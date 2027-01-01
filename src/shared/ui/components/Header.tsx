import { useState } from "react";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import LogoutIcon from "@mui/icons-material/Logout";
import MenuIcon from "@mui/icons-material/Menu";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import useScrollTrigger from "@mui/material/useScrollTrigger";
import { ThemeProvider, alpha, useTheme, type Theme } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import { Link as RouterLink, useLocation } from "react-router";
import { PALETTE, headerTheme } from "../theme";
import { useHeaderExtras } from "../context/HeaderExtrasContext";
import { UserAvatar } from "./UserAvatar";
import { NO_TRANSITION_IF_REDUCED } from "../motion";
import { LanguageSwitcher } from "./LanguageSwitcher";

export interface HeaderProps {
  /** Nombre del usuario con sesión activa (RF-03), o el email si aún no tiene perfil. Ausente mientras useSesion carga. */
  displayName?: string;
  /** RF-26: el avatar elegido, junto al nombre. */
  avatarKey?: string;
  /** Con sesión. Sin él, la cabecera pública (UX-15): Categorías, Cómo funciona, Iniciar sesión y Crear cuenta. */
  onLogout?: () => void;
  /** Mientras se sabe si hay sesión: sin botones de cuenta, para no ofrecer entrar a quien ya está dentro. */
  pending?: boolean;
  /** Solo muestra el enlace: la protección real de /admin está en el servidor (ADM-01). */
  isAdmin?: boolean;
  /**
   * Landings con imagen de cabecera (páginas de categoría): arriba del todo, sin
   * fondo ni borde, encima de la imagen, y sin espaciador (la imagen empieza en
   * el borde superior). Al bajar, al compactarse, recupera su fondo para que se lea.
   */
  overlay?: boolean;
}

/** Las páginas de la cabecera. Mi perfil y Administración van en el menú de la cuenta. */
const PAGES = [
  { path: "/inicio", labelKey: "breadcrumbs.inicio" },
  { path: "/categorias", labelKey: "breadcrumbs.categorias" },
  { path: "/perfil/entrevista", labelKey: "breadcrumbs.entrevista" },
  { path: "/como-funciona", labelKey: "guia.acercaDe" },
] as const;

/** UX-15: sin sesión, lo que se puede ver antes de crear una cuenta. */
const PUBLIC_PAGES = [
  { path: "/categorias", labelKey: "breadcrumbs.categorias" },
  { path: "/como-funciona", labelKey: "guia.acercaDe" },
] as const;

/** «Acerca de» tiene dos pestañas, cada una con su dirección (pages/AboutPage.tsx): en las dos, la página actual. */
const ABOUT_PATHS = ["/como-funciona", "/sobre-el-proyecto"];

/** Separación entre grupos: una línea fina clara sobre el fondo oscuro. */
const GROUP_BORDER = alpha(PALETTE.antiFlash, 0.28);

/**
 * Elementos de la cabecera que ocupan toda su altura y sin esquinas
 * redondeadas: al pasar el ratón, el resaltado va de arriba abajo.
 */
const FULL_HEIGHT_SX = { alignSelf: "stretch", borderRadius: 0, px: 2, minWidth: 0 };

/**
 * El logo cede sitio si no cabe todo (letra grande en el navegador, pantallas de
 * 320 px): se corta con «…» antes que dejar fuera el menú o los avisos. El nombre
 * completo sigue en el texto del enlace para el lector de pantalla.
 */
const LOGO_SX = { alignSelf: "center", fontWeight: "fontWeightBold", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } as const;

/** La página en la que se está: el mismo fondo que al pasar el ratón (el de los botones de texto de MUI). */
const CURRENT_PAGE_SX = { "&[aria-current='page']": { fontWeight: "fontWeightRegular", bgcolor: (theme: Theme) => alpha(theme.palette.primary.main, theme.palette.action.hoverOpacity) } };
/** Sobre la imagen de una landing, el fondo no queda bien: solo negrita. */
const CURRENT_PAGE_OVERLAY_SX = { "&[aria-current='page']": { fontWeight: "fontWeightRegular" } };
/** Los enlaces de la cabecera, finos; el de la página actual, algo más (arriba). */
const NAV_LINK_SX = { fontWeight: "fontWeightLight" };

/** Separador entre grupos: de arriba abajo con fondo; sobre la imagen de una landing, una línea corta, de la altura del texto. */
function separatorSx(transparent: boolean, sides: ("left" | "right")[]) {
  if (!transparent) return Object.fromEntries(sides.map((side) => [side === "left" ? "borderLeft" : "borderRight", `1px solid ${GROUP_BORDER}`]));
  const line = (side: "left" | "right") => ({ content: '""', position: "absolute", [side]: 0, top: "50%", height: 18, transform: "translateY(-50%)", borderLeft: `1px solid ${GROUP_BORDER}` });
  return { position: "relative", ...(sides.includes("left") ? { "&::before": line("left") } : {}), ...(sides.includes("right") ? { "&::after": line("right") } : {}) };
}

/**
 * La cabecera de toda la app (RF-39; pública desde UX-15). Sin sesión: logo,
 * Categorías, Cómo funciona, idioma, Iniciar sesión y Crear cuenta. Con sesión,
 * en escritorio, cuatro grupos:
 * páginas (Inicio, Categorías y Entrevista), la cuenta (avatar y nombre, que
 * abren un menú con Mi perfil, Administración si es admin y Cerrar sesión),
 * el idioma (ES | EN, como en la portada) y, a la derecha del todo, los
 * avisos que le pase la ruta (`HeaderExtrasProvider`). Mobile-first (ADR-07
 * apartado 6, UX-03): en móvil, logo, idioma, avisos y un menú con todo lo
 * demás. UX-06: oscura y fija arriba; al bajar se compacta.
 */
export function Header({ displayName, avatarKey, onLogout, pending = false, isAdmin, overlay = false }: HeaderProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { notifications } = useHeaderExtras();
  // Hasta `md`: entre 600 y 899 px la de escritorio no cabe y la campana queda fuera de la pantalla.
  const isMobile = useMediaQuery(theme.breakpoints.down("md"), { noSsr: true });
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const closeMenu = () => setMenuAnchor(null);
  const isCompact = useScrollTrigger({ disableHysteresis: true, threshold: 16 });
  const { pathname } = useLocation();
  // Activa también dentro de la página (una categoría, dentro de Categorías).
  const isCurrent = (path: string) => pathname === path || pathname.startsWith(`${path}/`) || (ABOUT_PATHS.includes(path) && ABOUT_PATHS.includes(pathname));
  // En la portada, sin fondo también al bajar: va siempre sobre sus imágenes.
  const onLanding = pathname === "/";
  // Sobre una foto, como en la portada: sin fondo también al bajar. Fuera de la portada, además, no se queda
  // fija: se va con la página, y así nunca queda transparente sobre un fondo claro (Inicio, la primera vez).
  const transparent = overlay;
  const floating = overlay && !onLanding;
  const signedIn = onLogout !== undefined;
  const pages = signedIn ? PAGES : PUBLIC_PAGES;

  // Lo común a los dos menús (móvil y cuenta): Mi perfil, Administración y Cerrar sesión.
  const accountItems = [
    <MenuItem key="perfil" component={RouterLink} to="/perfil" onClick={closeMenu}>
      <ListItemIcon>
        <PersonOutlinedIcon fontSize="small" />
      </ListItemIcon>
      {t("breadcrumbs.miPerfil")}
    </MenuItem>,
    ...(isAdmin
      ? [
          <MenuItem key="admin" component={RouterLink} to="/admin" onClick={closeMenu}>
            <ListItemIcon>
              <AdminPanelSettingsOutlinedIcon fontSize="small" />
            </ListItemIcon>
            {t("breadcrumbs.administracion")}
          </MenuItem>,
        ]
      : []),
    <Divider key="divider" />,
    <MenuItem
      key="logout"
      onClick={() => {
        closeMenu();
        onLogout?.();
      }}
    >
      <ListItemIcon>
        <LogoutIcon fontSize="small" />
      </ListItemIcon>
      {t("panel.cerrarSesion")}
    </MenuItem>,
  ];

  // Sin sesión, en el menú de móvil: entrar o crear la cuenta.
  const publicAccountItems = [
    <MenuItem key="login" component={RouterLink} to="/login" onClick={closeMenu}>
      {t("landing.iniciarSesion")}
    </MenuItem>,
    <MenuItem key="register" component={RouterLink} to="/registro" onClick={closeMenu}>
      {t("landing.crearCuenta")}
    </MenuItem>,
  ];

  return (
    <ThemeProvider theme={headerTheme}>
      {/*
        Fija (no "sticky"): al compactarse baja de altura, y si ocupara sitio en la página, el contenido subiría,
        el desplazamiento volvería a menos de 16 px y la cabecera se agrandaría otra vez, sin parar (fallo visto
        al bajar 1 o 2 px). Fija no ocupa sitio: el hueco lo guarda el espaciador de abajo, de altura constante.
      */}
      <AppBar
        position={floating ? "absolute" : "fixed"}
        elevation={isCompact && !transparent ? 4 : 0}
        data-compact={isCompact}
        data-transparent={transparent}
        sx={{
          bgcolor: transparent ? "transparent" : "background.default",
          color: "text.primary",
          transition: "box-shadow 200ms, background-color 200ms",
          ...NO_TRANSITION_IF_REDUCED,
        }}
      >
        <Toolbar sx={{ justifyContent: "space-between", alignItems: "stretch", gap: 1, pr: { xs: 0, sm: 0 }, minHeight: { xs: isCompact ? 48 : 56, sm: isCompact ? 48 : 64 }, transition: "min-height 200ms ease", ...NO_TRANSITION_IF_REDUCED }}>
          {/* El logo lleva a la portada; en la propia portada, no es un enlace (UX-15). */}
          {pathname === "/" ? (
            <Typography variant="h3" component="span" sx={LOGO_SX}>
              MyLifeMirror
            </Typography>
          ) : (
            <Typography variant="h3" component={RouterLink} to="/" sx={{ ...LOGO_SX, color: "inherit", textDecoration: "none" }}>
              MyLifeMirror
            </Typography>
          )}
          {isMobile ? (
            <Box sx={{ display: "flex", alignItems: "stretch", flexShrink: 0 }}>
              <Box sx={{ display: "flex", alignItems: "center", pr: 1 }}>
                <LanguageSwitcher />
              </Box>
              {notifications}
              <IconButton
                aria-label={t("comun.abrirMenu")}
                aria-haspopup="menu"
                aria-expanded={menuAnchor ? "true" : undefined}
                onClick={(event) => setMenuAnchor(event.currentTarget)}
                sx={{ ...FULL_HEIGHT_SX, px: 1.5, color: "inherit" }}
              >
                <MenuIcon />
              </IconButton>
              <Menu anchorEl={menuAnchor} open={menuAnchor !== null} onClose={closeMenu}>
                {displayName ? (
                  <Typography variant="body2" color="text.secondary" sx={{ px: 2, py: 1 }}>
                    {displayName}
                  </Typography>
                ) : null}
                {displayName ? <Divider /> : null}
                {pages.map((page) => (
                  <MenuItem key={page.path} component={RouterLink} to={page.path} onClick={closeMenu} selected={isCurrent(page.path)} aria-current={isCurrent(page.path) ? "page" : undefined}>
                    {t(page.labelKey)}
                  </MenuItem>
                ))}
                <Divider />
                {signedIn ? accountItems : pending ? null : publicAccountItems}
              </Menu>
            </Box>
          ) : (
            <Box sx={{ display: "flex", alignItems: "stretch" }}>
              <Box component="nav" aria-label={t("comun.paginas")} sx={{ display: "flex", alignItems: "stretch" }}>
                {pages.map((page) => (
                  <Button key={page.path} component={RouterLink} to={page.path} aria-current={isCurrent(page.path) ? "page" : undefined} sx={{ ...FULL_HEIGHT_SX, ...NAV_LINK_SX, ...(transparent ? CURRENT_PAGE_OVERLAY_SX : CURRENT_PAGE_SX) }}>
                    {t(page.labelKey)}
                  </Button>
                ))}
              </Box>
              {signedIn && <Box role="group" aria-label={t("comun.miCuenta")} sx={{ display: "flex", alignItems: "stretch", ml: 1, ...separatorSx(transparent, ["left", "right"]) }}>
                <Button
                  aria-haspopup="menu"
                  aria-expanded={menuAnchor ? "true" : undefined}
                  onClick={(event) => setMenuAnchor(event.currentTarget)}
                  endIcon={<ExpandMoreIcon />}
                  sx={{ ...FULL_HEIGHT_SX, gap: 1, color: "inherit" }}
                >
                  {avatarKey ? <UserAvatar avatarKey={avatarKey} size={32} /> : null}
                  {displayName ?? ""}
                </Button>
                <Menu anchorEl={menuAnchor} open={menuAnchor !== null} onClose={closeMenu} anchorOrigin={{ vertical: "bottom", horizontal: "right" }} transformOrigin={{ vertical: "top", horizontal: "right" }}>
                  {accountItems}
                </Menu>
              </Box>}
              <Box sx={{ display: "flex", alignItems: "center", px: 2, ...(signedIn ? {} : separatorSx(transparent, ["left"])) }}>
                <LanguageSwitcher />
              </Box>
              {/* En la portada no: sus botones de entrar y crear la cuenta ya están en la primera pantalla. */}
              {!signedIn && !pending && !onLanding && (
                <Box sx={{ display: "flex", alignItems: "stretch", ...separatorSx(transparent, ["left"]) }}>
                  <Button component={RouterLink} to="/login" sx={FULL_HEIGHT_SX}>
                    {t("landing.iniciarSesion")}
                  </Button>
                  <Button component={RouterLink} to="/registro" variant="contained" color="secondary" sx={{ alignSelf: "center", mx: 2 }}>
                    {t("landing.crearCuenta")}
                  </Button>
                </Box>
              )}
              {notifications ? <Box sx={{ display: "flex", alignItems: "stretch", ...separatorSx(transparent, ["left"]) }}>{notifications}</Box> : null}
            </Box>
          )}
        </Toolbar>
      </AppBar>
      {!overlay && <Box aria-hidden data-testid="header-spacer" sx={{ height: { xs: 56, sm: 64 }, flexShrink: 0 }} />}
    </ThemeProvider>
  );
}
