import { createContext, startTransition, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

export interface SessionState {
  loading: boolean;
  authenticated: boolean;
  email?: string;
  /** `undefined` mientras carga o si el usuario todavía no configuró su perfil (RF-03). */
  name?: string;
  /** RF-26: clave del avatar elegido, si lo hay. */
  avatarKey?: string;
  /** Rol de la sesión. Solo sirve para adaptar la interfaz: la autorización real la hace el servidor (ADM-01). */
  rol?: "usuario" | "premium" | "admin";
  /** RF-40: si este despliegue tiene un proveedor de IA (sin él, la opción ni se ofrece). */
  aiIdeasAvailable?: boolean;
  /**
   * Lo que pintaba la cabecera la última vez en este navegador, mientras se comprueba la sesión: así no salta
   * de la versión sin cuenta a la de la cuenta al cargar. Solo para pintar; no da acceso a nada.
   */
  lastKnown?: LastKnownSession;
}

/** Sin el email: el nombre (si lo hay), el avatar y si es administrador. Se borra al cerrar sesión. */
export interface LastKnownSession {
  name?: string;
  avatarKey?: string;
  isAdmin: boolean;
}

const LAST_KNOWN_KEY = "mylifemirror.sesion";

function readLastKnown(): LastKnownSession | undefined {
  try {
    const stored = window.localStorage.getItem(LAST_KNOWN_KEY);
    return stored ? (JSON.parse(stored) as LastKnownSession) : undefined;
  } catch {
    return undefined;
  }
}

function saveLastKnown(session: LastKnownSession | undefined) {
  try {
    if (session) window.localStorage.setItem(LAST_KNOWN_KEY, JSON.stringify(session));
    else window.localStorage.removeItem(LAST_KNOWN_KEY);
  } catch {
    // localStorage puede fallar (modo privado estricto): entonces la cabecera espera a la sesión, como antes.
  }
}

export interface SessionContextValue extends SessionState {
  /**
   * Vuelve a consultar /api/accounts/session. Necesario porque el estado de sesión se
   * carga una vez al montar — sin esto, guardar el perfil (RF-03) no se
   * reflejaría en el Header hasta recargar la página o navegar fuera y
   * volver (bug real encontrado en pruebas manuales).
   */
  refresh: () => void;
  /** Al cerrar sesión: la interfaz lo sabe ya, sin esperar a otra consulta (la portada sigue dentro de la misma ruta). */
  signOut: () => void;
}

const SessionContext = createContext<SessionContextValue | undefined>(undefined);

/**
 * Única fuente de verdad de "quién ha iniciado sesión" — `SessionRoute` la instala una
 * vez para todas las pantallas que dependen de la sesión (las protegidas y las que
 * cambian con ella: portada, categorías, ayuda); ProtectedLayout y cualquier pantalla
 * dentro (ProfileForm) leen del mismo contexto, así que comparten una sola llamada a
 * /api/accounts/session y pueden invalidarla entre sí. Dentro de otro, no crea uno
 * nuevo: usa el de fuera (y no repite la llamada).
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const outer = useContext(SessionContext);
  if (outer) return <>{children}</>;
  return <OwnSessionProvider>{children}</OwnSessionProvider>;
}

function OwnSessionProvider({ children }: { children: ReactNode }) {
  const [formState, setFormState] = useState<SessionState>(() => ({ loading: true, authenticated: false, lastKnown: readLastKnown() }));
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const refresh = useCallback(() => {
    fetch("/api/accounts/session")
      .then((response) => response.json())
      .then((data) => {
        if (mounted.current) {
          saveLastKnown(data.autenticado ? { name: data.name, avatarKey: data.avatarKey, isAdmin: data.rol === "admin" } : undefined);
          // Como transición: si la sesión trae una pantalla que aún no se ha descargado (la versión con sesión
          // de una página), se queda a la vista la de ahora hasta que llegue, en vez del indicador de carga.
          startTransition(() => setFormState({ loading: false, authenticated: !!data.autenticado, email: data.email, name: data.name, avatarKey: data.avatarKey, rol: data.autenticado ? (data.rol ?? "usuario") : undefined, aiIdeasAvailable: data.aiIdeasAvailable === true }));
        }
      })
      .catch(() => {
        if (mounted.current) startTransition(() => setFormState({ loading: false, authenticated: false }));
      });
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const signOut = useCallback(() => {
    saveLastKnown(undefined);
    setFormState({ loading: false, authenticated: false });
  }, []);

  return <SessionContext.Provider value={{ ...formState, refresh, signOut }}>{children}</SessionContext.Provider>;
}

/** Debe usarse dentro de <SessionProvider> — lo instala ProtectedRoute. */
// eslint-disable-next-line react-refresh/only-export-components -- hook de contexto, convención habitual junto a su Provider.
export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession debe usarse dentro de <SessionProvider> (ver ProtectedRoute)");
  }
  return context;
}

/** Como `useSession` pero sin lanzar fuera de un `SessionProvider` (pantallas que solo la usan para pulir la interfaz). */
// eslint-disable-next-line react-refresh/only-export-components -- hook de contexto, convención habitual junto a su Provider.
export function useOptionalSession(): SessionContextValue | undefined {
  return useContext(SessionContext);
}
