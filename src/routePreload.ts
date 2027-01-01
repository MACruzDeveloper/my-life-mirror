import type { FetchQueryOptions, QueryClient, QueryKey } from "@tanstack/react-query";
import { profileQuery } from "@modules/accounts/ui/queries";
import { eventsQuery } from "@modules/agenda/ui/queries";
import { experiencesQuery, historyQuery, latestScoresQuery } from "@modules/assessments/ui/queries";
import { categoriesQuery, categoryLabelsQuery } from "@modules/categories/ui/queries";
import { recommendationsQuery } from "@modules/recommendations/ui/queries";

/**
 * El código de cada pantalla, en su propio archivo (App.tsx, `lazyNamed`). Pedirlo antes de tiempo
 * no lo descarga dos veces: el navegador guarda cada módulo.
 */
export const SCREENS = {
  privacyPolicy: () => import("@pages/PrivacyPolicyPage"),
  register: () => import("@modules/accounts/ui/RegisterForm"),
  login: () => import("@modules/accounts/ui/LoginForm"),
  requestPasswordReset: () => import("@modules/accounts/ui/RequestPasswordResetForm"),
  resetPassword: () => import("@modules/accounts/ui/ResetPasswordForm"),
  dataPrivacy: () => import("@modules/accounts/ui/DataPrivacyPage"),
  profile: () => import("@modules/accounts/ui/ProfileForm"),
  account: () => import("@modules/accounts/ui/AccountPage"),
  home: () => import("@modules/panel/ui/home/Home"),
  /** Los gráficos del panel de Inicio (Dashboard), aparte por su tamaño. */
  balanceCard: () => import("@modules/assessments/ui/balance/BalanceCard"),
  evolutionPanel: () => import("@modules/assessments/ui/evolution/EvolutionPanel"),
  interview: () => import("@modules/assessments/ui/InterviewPage"),
  results: () => import("@modules/assessments/ui/ResultsPage"),
  calendar: () => import("@modules/agenda/ui/CalendarPage"),
  categories: () => import("@modules/categories/ui/CategoriesPage"),
  category: () => import("@modules/categories/ui/CategoryPage"),
  publicCategory: () => import("@modules/categories/ui/PublicCategoryPage"),
  about: () => import("@pages/AboutPage"),
  notFound: () => import("@pages/NotFoundPage"),
  admin: () => import("@modules/admin/ui/AdminPage"),
  help: () => import("@modules/wellbeing/ui/HelpPage"),
} as const;

type Screen = keyof typeof SCREENS;
type Prefetch = (client: QueryClient) => Promise<void>;

/** Las mismas opciones (clave y petición) que usa la pantalla con `useQuery`: los datos caen en su sitio de la caché. */
function inCache<TData, TKey extends QueryKey>(options: FetchQueryOptions<TData, Error, TData, TKey>): Prefetch {
  return (client) => client.prefetchQuery(options);
}

const PROFILE = inCache(profileQuery);
const EVENTS = inCache(eventsQuery);
const EXPERIENCES = inCache(experiencesQuery);
const HISTORY = inCache(historyQuery);
const LATEST_SCORES = inCache(latestScoresQuery);
const CATEGORIES = inCache(categoriesQuery);
const CATEGORY_LABELS = inCache(categoryLabelsQuery);
const RECOMMENDATIONS = inCache(recommendationsQuery);

interface RoutePreload {
  screens: (signedIn: boolean) => Screen[];
  /** Lo que la pantalla pide al abrirse: con los datos ya en la caché, se pinta entera a la primera. */
  data: Prefetch[];
  /** Solo con sesión: sin ella, la pantalla manda a /login y sus datos responderían 401. */
  private: boolean;
}

const ACCOUNT_SECTIONS: Record<string, RoutePreload> = {
  "/perfil": { screens: () => ["account", "profile"], data: [PROFILE], private: true },
  "/perfil/entrevista": { screens: () => ["account", "interview"], data: [LATEST_SCORES, CATEGORIES, HISTORY, RECOMMENDATIONS, EXPERIENCES, CATEGORY_LABELS], private: true },
  "/perfil/resultados": { screens: () => ["account", "results"], data: [LATEST_SCORES, RECOMMENDATIONS, CATEGORY_LABELS], private: true },
  "/perfil/calendario": { screens: () => ["account", "calendar"], data: [EVENTS, CATEGORIES, CATEGORY_LABELS], private: true },
  "/perfil/datos": { screens: () => ["account", "dataPrivacy"], data: [], private: true },
};

const ROUTES: Record<string, RoutePreload> = {
  ...ACCOUNT_SECTIONS,
  "/inicio": { screens: () => ["home", "balanceCard", "evolutionPanel"], data: [LATEST_SCORES, PROFILE, HISTORY, RECOMMENDATIONS, CATEGORY_LABELS], private: true },
  "/categorias": { screens: () => ["categories"], data: [CATEGORY_LABELS], private: false },
  "/como-funciona": { screens: () => ["about"], data: [], private: false },
  "/sobre-el-proyecto": { screens: () => ["about"], data: [], private: false },
  "/login": { screens: () => ["login"], data: [], private: false },
  "/registro": { screens: () => ["register"], data: [], private: false },
};

/** La página de una categoría: una por clave, con o sin sesión (UX-15). */
const CATEGORY_PAGE: RoutePreload = { screens: (signedIn) => [signedIn ? "category" : "publicCategory"], data: [CATEGORY_LABELS], private: false };

function routeFor(path: string): RoutePreload | undefined {
  const normalized = path.length > 1 ? path.replace(/\/+$/, "") : path;
  return ROUTES[normalized] ?? (normalized.startsWith("/categorias/") ? CATEGORY_PAGE : undefined);
}

function loadScreens(screens: Screen[]): Promise<unknown> {
  // Si falla (sin conexión), nada: al entrar en la pantalla se vuelve a pedir, como siempre.
  return Promise.all(screens.map((screen) => SCREENS[screen]().catch(() => undefined)));
}

/**
 * Precarga una pantalla antes de entrar en ella (al apuntar a su enlace): su código y sus datos,
 * en la caché de TanStack Query. Con la caché sin caducidad, lo que ya está no se vuelve a pedir.
 */
export async function preloadRoute(path: string, client: QueryClient, signedIn: boolean): Promise<void> {
  const route = routeFor(path);
  if (!route || (route.private && !signedIn)) return;
  await Promise.all([loadScreens(route.screens(signedIn)), ...route.data.map((prefetch) => prefetch(client))]);
}

/** Las pantallas principales: su código se descarga cuando el navegador queda libre, sin esperar al clic. */
const MAIN_SCREENS = {
  signedIn: ["home", "balanceCard", "evolutionPanel", "account", "interview", "results", "categories", "category", "about"],
  signedOut: ["categories", "publicCategory", "about", "login", "register"],
} satisfies Record<string, Screen[]>;

export function preloadMainScreens(signedIn: boolean): Promise<unknown> {
  return loadScreens(signedIn ? MAIN_SCREENS.signedIn : MAIN_SCREENS.signedOut);
}
