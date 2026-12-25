import { Suspense, type ReactNode } from "react";
import Box from "@mui/material/Box";
import { Outlet } from "react-router";
import { Header } from "./Header";
import { HelpFooter } from "./HelpLink";
import { PageLoader } from "./PageLoader";

/**
 * Envoltura de las páginas de cuenta sin sesión (registro, login, recuperar
 * contraseña, política de privacidad): la cabecera pública de la app (UX-15),
 * con el idioma, para que alguien que no lee español pueda cambiar a inglés
 * antes de tener cuenta (RNF-10). Al pie, el enlace a las líneas de ayuda (RF-30).
 * La portada, las categorías y «Cómo funciona» usan `ProtectedLayout`, que
 * cambia la cabecera según haya sesión.
 */
export function PublicLayout({ children }: { children?: ReactNode }) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100dvh" }}>
      <Box sx={{ flexGrow: 1 }}>
        <Header />
        {/* Cada pantalla llega en su propio archivo (App.tsx): mientras, la cabecera se queda. */}
        <Suspense fallback={<PageLoader />}>{children ?? <Outlet />}</Suspense>
      </Box>
      <HelpFooter />
    </Box>
  );
}
