import { lazy, Suspense, type ComponentType } from 'react'
import { useTranslation } from 'react-i18next'
import { BrowserRouter, Outlet, Route, Routes } from 'react-router'
import { Landing } from '@pages/Landing'
import { RequireSession, SessionRoute } from '@modules/accounts/ui/ProtectedRoute'
import { AdminRoute } from '@modules/admin/ui/AdminRoute'
import { CategoriesRoute, CategoryPageRoute } from '@modules/categories/ui/routes'
import { ScrollToTopOnNavigate } from '@shared/ui/components/ScrollToTopOnNavigate'
import { ProtectedLayout } from '@shared/ui/components/ProtectedLayout'
import { HomeFrame } from '@modules/panel/ui/home/HomeFrame'
import { ProfileFrame } from '@modules/accounts/ui/ProfileFrame'
import { PublicLayout } from '@shared/ui/components/PublicLayout'
import { AppErrorBoundary } from '@shared/ui/components/AppErrorBoundary'
import { PageLoader } from '@shared/ui/components/PageLoader'
import { RoutePreloader } from './RoutePreloader'
import { SCREENS } from './routePreload'

/**
 * Cada pantalla, en su propio archivo: se descarga al entrar en ella, no con la portada
 * (animations-v2.md, apartado 5; plan portada-threejs.md, fase 1). Solo la portada va en el
 * archivo inicial, porque es la primera que se pinta. Las pantallas exportan con nombre;
 * `lazy()` pide un `default`.
 */
function lazyNamed<K extends string, P extends object>(load: () => Promise<Record<K, ComponentType<P>>>, name: K) {
  return lazy(async () => ({ default: (await load())[name] }))
}

const PrivacyPolicyPage = lazyNamed(SCREENS.privacyPolicy, 'PrivacyPolicyPage')
const RegisterForm = lazyNamed(SCREENS.register, 'RegisterForm')
const LoginForm = lazyNamed(SCREENS.login, 'LoginForm')
const RequestPasswordResetForm = lazyNamed(SCREENS.requestPasswordReset, 'RequestPasswordResetForm')
const ResetPasswordForm = lazyNamed(SCREENS.resetPassword, 'ResetPasswordForm')
const DataPrivacyPage = lazyNamed(SCREENS.dataPrivacy, 'DataPrivacyPage')
const ProfileForm = lazyNamed(SCREENS.profile, 'ProfileForm')
const Home = lazyNamed(SCREENS.home, 'Home')
const InterviewPage = lazyNamed(SCREENS.interview, 'InterviewPage')
const ResultsPage = lazyNamed(SCREENS.results, 'ResultsPage')
const CalendarPage = lazyNamed(SCREENS.calendar, 'CalendarPage')
const AboutRoute = lazyNamed(SCREENS.about, 'AboutRoute')
const NotFoundPage = lazyNamed(SCREENS.notFound, 'NotFoundPage')
const AdminPage = lazyNamed(SCREENS.admin, 'AdminPage')
const HelpRoute = lazyNamed(SCREENS.help, 'HelpRoute')

function App() {
  const { t } = useTranslation()

  return (
    <BrowserRouter>
      <ScrollToTopOnNavigate />
      {/* UX-14: si una pantalla falla al pintarse, un aviso en lugar de una pantalla en blanco. */}
      <AppErrorBoundary>
        {/*
          La única espera de las pantallas (07_UI.md, apartado 8): en la primera carga, el indicador a pantalla
          completa; al navegar (el router lo hace como transición), React deja la página anterior entera a la
          vista hasta que la nueva está lista. Ningún marco (ProtectedLayout, PublicLayout, AccountPage) tiene la
          suya: se montaría de nuevo al cambiar de marco y enseñaría medio marco con el indicador.
        */}
        <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Páginas de cuenta sin sesión, con la cabecera pública (UX-15). */}
          <Route element={<PublicLayout />}>
            <Route path="/registro" element={<RegisterForm />} />
            <Route path="/login" element={<LoginForm />} />
            <Route path="/olvide-password" element={<RequestPasswordResetForm />} />
            <Route path="/restablecer-password" element={<ResetPasswordForm />} />
            <Route path="/politica-privacidad" element={<PrivacyPolicyPage />} />
          </Route>
          {/*
            Ruta de diseño: un único SessionProvider para todas las pantallas que dependen de la sesión (no se
            remonta al navegar). Las de arriba cambian con ella (UX-15: con sesión, la cabecera de la cuenta;
            sin ella, la pública); las de `RequireSession`, solo con sesión.
          */}
          <Route
            element={
              <SessionRoute>
                <RoutePreloader />
                <Outlet />
              </SessionRoute>
            }
          >
            {/* UX-08: la portada ocupa toda la pantalla; la cabecera va transparente encima. */}
            <Route
              path="/"
              element={
                <ProtectedLayout overlayHeader>
                  <Landing />
                </ProtectedLayout>
              }
            />
            {/* RF-30: pública, con la cabecera de la app si hay sesión. */}
            <Route path="/ayuda" element={<HelpRoute />} />
            {/* «Acerca de»: una página, una pestaña por dirección. */}
            <Route path="/como-funciona" element={<AboutRoute />} />
            <Route path="/sobre-el-proyecto" element={<AboutRoute />} />
            <Route path="/categorias" element={<CategoriesRoute />} />
            <Route path="/categorias/:key" element={<CategoryPageRoute />} />
            {/* SEO: una dirección que no existe dice que no existe (y no se indexa), en vez de una pantalla en blanco. */}
            <Route
              path="*"
              element={
                <ProtectedLayout>
                  <NotFoundPage />
                </ProtectedLayout>
              }
            />
            <Route element={<RequireSession />}>
              <Route
                path="/inicio"
                element={
                  <HomeFrame>
                    <Home />
                  </HomeFrame>
                }
              />
              <Route
                path="/perfil"
                element={<ProfileFrame breadcrumbs={[{ label: t('breadcrumbs.inicio'), path: '/inicio' }, { label: t('breadcrumbs.miPerfil') }]} />}
              >
                <Route index element={<ProfileForm />} />
                <Route path="entrevista" element={<InterviewPage />} />
                <Route path="resultados" element={<ResultsPage />} />
                <Route path="calendario" element={<CalendarPage />} />
                <Route path="datos" element={<DataPrivacyPage />} />
              </Route>
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <ProtectedLayout
                      breadcrumbs={[
                        { label: t('breadcrumbs.inicio'), path: '/inicio' },
                        { label: t('breadcrumbs.administracion') },
                      ]}
                    >
                      <AdminPage />
                    </ProtectedLayout>
                  </AdminRoute>
                }
              />
            </Route>
          </Route>
        </Routes>
        </Suspense>
      </AppErrorBoundary>
    </BrowserRouter>
  )
}

export default App
