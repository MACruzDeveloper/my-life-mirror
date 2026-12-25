import { lazy, Suspense, type ReactNode } from "react";
import { Navigate, Outlet } from "react-router";
import { SessionProvider, useSession } from "@shared/ui/context/SessionContext";
import { HeaderExtrasProvider } from "@shared/ui/context/HeaderExtrasContext";
import { SessionExpiredDialog } from "@shared/ui/components/SessionExpiredDialog";
import { PageLoader } from "@shared/ui/components/PageLoader";

/** Aparte: la portada (en el archivo inicial) también va dentro de `SessionRoute`, y sin sesión no la necesita. */
const NotificationsBell = lazy(() => import("@modules/panel/ui/notifications/NotificationsBell").then((module) => ({ default: module.NotificationsBell })));

/**
 * UX-15: la sesión para todas las pantallas que dependen de ella, protegidas o no
 * (portada, categorías, ayuda). Con sesión, la cabecera lleva la campana de avisos
 * (`NotificationsBell`, que la cabecera compartida no puede importar) y el aviso de
 * sesión caducada (SEC-05); sin ella, nada de eso. Como ruta de diseño, el proveedor
 * no se desmonta al navegar entre ellas: la sesión se consulta una sola vez.
 */
export function SessionRoute({ children }: { children?: ReactNode }) {
  return (
    <SessionProvider>
      <SessionExtras>{children ?? <Outlet />}</SessionExtras>
    </SessionProvider>
  );
}

function SessionExtras({ children }: { children: ReactNode }) {
  const { authenticated } = useSession();
  if (!authenticated) return <>{children}</>;
  return (
    <HeaderExtrasProvider
      notifications={
        <Suspense fallback={null}>
          <NotificationsBell />
        </Suspense>
      }
    >
      {children}
      <SessionExpiredDialog />
    </HeaderExtrasProvider>
  );
}

/** Solo con sesión: sin ella, a /login (ADR-06). */
export function RequireSession({ children }: { children?: ReactNode }) {
  const { loading, authenticated } = useSession();
  if (loading) return <PageLoader />;
  if (!authenticated) return <Navigate to="/login" replace />;
  return <>{children ?? <Outlet />}</>;
}

/**
 * Envoltura de ruta — RF-39: `SessionRoute` más `RequireSession`, para usar una
 * pantalla protegida suelta (los tests). En la app, `App.tsx` los anida como rutas
 * de diseño.
 */
export function ProtectedRoute({ children }: { children?: ReactNode }) {
  return (
    <SessionRoute>
      <RequireSession>{children}</RequireSession>
    </SessionRoute>
  );
}
