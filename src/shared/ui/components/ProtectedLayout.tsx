import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import { useNavigate } from "react-router";
import { Breadcrumbs, type BreadcrumbItem } from "./Breadcrumbs";
import { Header } from "./Header";
import { HelpFooter } from "./HelpLink";
import { MAIN_CONTENT_ID, SkipLink } from "./SkipLink";
import { useOptionalSession } from "../context/SessionContext";
import { LAYOUT } from "../layout";

export interface ProtectedLayoutProps {
  /**
   * Sin migas: pantallas de nivel superior dentro del área autenticada (Home).
   * Tipo `MigaDePan` (de Breadcrumbs.tsx) sin traducir todavía — pendiente,
   * ver AGENTS.md sobre nombres en inglés.
   */
  breadcrumbs?: BreadcrumbItem[];
  /** Página ancha (con menú lateral): las migas se alinean con su contenedor. */
  wide?: boolean;
  /** Landing con imagen de cabecera: la cabecera de la app va transparente encima de ella (ver `Header`). */
  overlayHeader?: boolean;
  children: ReactNode;
}

/**
 * Envoltura visual común a toda pantalla con la cabecera de la app (RF-39; también las públicas desde UX-15): `Header` +
 * breadcrumbs opcionales. Factorizado de `Home` en cuanto apareció una
 * segunda pantalla protegida (RF-03) — evita repetir el cableado de
 * sesión/cierre de sesión en cada página nueva. Lee de `useSession`
 * (contexto instalado por `ProtectedRoute`), no de una llamada propia — así
 * comparte el mismo estado que cualquier hijo (p. ej. `ProfileForm`, que
 * puede invalidarlo con `refresh()` tras guardar).
 */
export function ProtectedLayout({ breadcrumbs, wide = false, overlayHeader = false, children }: ProtectedLayoutProps) {
  const session = useOptionalSession();
  const navigate = useNavigate();
  // Mientras se comprueba la sesión, la cabecera que tenía la última vez (sin saltar de una versión a otra).
  const lastKnown = session?.loading ? session.lastKnown : undefined;

  async function handleLogout() {
    await fetch("/api/accounts/logout", { method: "POST" });
    // La portada está dentro de la misma ruta de sesión: se le dice ya que no hay sesión (la caché se vacía al volver a entrar).
    session?.signOut();
    // A la portada, no al formulario de inicio de sesión: quien sale no tiene por qué querer volver a entrar.
    navigate("/", { replace: true });
  }

  return (
    // El pie, siempre al fondo de la pantalla: si iba justo después del contenido, saltaba cada vez que
    // llegaban datos (Lighthouse, 18 oct.). El contenido va en un bloque normal, no como hijo flex.
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100dvh" }}>
      <SkipLink />
      <Box sx={{ flexGrow: 1 }}>
        {/* name (RF-03) tiene prioridad sobre el email en cuanto existe — ver api/sesion.ts. */}
        {/* UX-15: también en las páginas que se ven sin sesión (categorías, cómo funciona); ahí, la cabecera pública. */}
        {session?.authenticated ? (
          <Header displayName={session.name ?? session.email} avatarKey={session.avatarKey} onLogout={handleLogout} isAdmin={session.rol === "admin"} overlay={overlayHeader} />
        ) : lastKnown ? (
          <Header displayName={lastKnown.name} avatarKey={lastKnown.avatarKey} onLogout={handleLogout} isAdmin={lastKnown.isAdmin} overlay={overlayHeader} />
        ) : (
          <Header pending={session?.loading ?? false} overlay={overlayHeader} />
        )}
        {breadcrumbs ? <Breadcrumbs items={breadcrumbs} align="start" maxWidth={wide ? LAYOUT.wide : LAYOUT.page} /> : null}
        {/* El contenido de la pantalla, sin la cabecera ni las migas: lo que anuncia el lector de pantalla como principal. */}
        <Box component="main" id={MAIN_CONTENT_ID} tabIndex={-1} sx={{ outline: "none" }}>
          {/*
            Sin espera propia: la de App.tsx, encima de todas las rutas. Al navegar, React mantiene la página
            anterior entera (cabecera incluida) hasta que la nueva está lista; una espera aquí se montaría de
            nuevo con cada marco y enseñaría medio marco con el indicador de carga.
          */}
          {children}
        </Box>
      </Box>
      {/* RF-30: en toda pantalla protegida, igual para todo el mundo. */}
      <HelpFooter />
    </Box>
  );
}
