import { lazy, Suspense, type ComponentType } from 'react'
import { useTranslation } from 'react-i18next'
import { BrowserRouter, Route, Routes } from 'react-router'
import { Landing } from '@pages/Landing'
import { RequireSession, SessionRoute } from '@modules/accounts/ui/ProtectedRoute'
import { AdminRoute } from '@modules/admin/ui/AdminRoute'
import { CategoriesRoute, CategoryPageRoute } from '@modules/categories/ui/routes'
import { ScrollToTopOnNavigate } from '@shared/ui/components/ScrollToTopOnNavigate'
import { ProtectedLayout } from '@shared/ui/components/ProtectedLayout'
import { PublicLayout } from '@shared/ui/components/PublicLayout'
import { AppErrorBoundary } from '@shared/ui/components/AppErrorBoundary'
import { PageLoader } from '@shared/ui/components/PageLoader'

/**
 * Cada pantalla, en su propio archivo: se descarga al entrar en ella, no con la portada
 * (animations-v2.md, apartado 5; plan portada-threejs.md, fase 1). Solo la portada va en el
 * archivo inicial, porque es la primera que se pinta. Las pantallas exportan con nombre;
 * `lazy()` pide un `default`.
 */
function lazyNamed<K extends string, P extends object>(load: () => Promise<Record<K, ComponentType<P>>>, name: K) {
  return lazy(async () => ({ default: (await load())[name] }))
}

const PrivacyPolicyPage = lazyNamed(() => import('@pages/PrivacyPolicyPage'), 'PrivacyPolicyPage')
const RegisterForm = lazyNamed(() => import('@modules/accounts/ui/RegisterForm'), 'RegisterForm')
const LoginForm = lazyNamed(() => import('@modules/accounts/ui/LoginForm'), 'LoginForm')
const RequestPasswordResetForm = lazyNamed(() => import('@modules/accounts/ui/RequestPasswordResetForm'), 'RequestPasswordResetForm')
const ResetPasswordForm = lazyNamed(() => import('@modules/accounts/ui/ResetPasswordForm'), 'ResetPasswordForm')
const DataPrivacyPage = lazyNamed(() => import('@modules/accounts/ui/DataPrivacyPage'), 'DataPrivacyPage')
const ProfileForm = lazyNamed(() => import('@modules/accounts/ui/ProfileForm'), 'ProfileForm')
// Con su propio `lazy()`: su parámetro opcional (`= {}`) no deja inferir las props a `lazyNamed`.
const AccountPage = lazy(() => import('@modules/accounts/ui/AccountPage').then((m) => ({ default: m.AccountPage })))
const Home = lazyNamed(() => import('@modules/panel/ui/home/Home'), 'Home')
const InterviewPage = lazyNamed(() => import('@modules/assessments/ui/InterviewPage'), 'InterviewPage')
const ResultsPage = lazyNamed(() => import('@modules/assessments/ui/ResultsPage'), 'ResultsPage')
const CalendarPage = lazyNamed(() => import('@modules/agenda/ui/CalendarPage'), 'CalendarPage')
const HowItWorksRoute = lazyNamed(() => import('@pages/HowItWorksPage'), 'HowItWorksRoute')
const AboutRoute = lazyNamed(() => import('@pages/AboutPage'), 'AboutRoute')
const NotFoundPage = lazyNamed(() => import('@pages/NotFoundPage'), 'NotFoundPage')
const AdminPage = lazyNamed(() => import('@modules/admin/ui/AdminPage'), 'AdminPage')
const HelpRoute = lazyNamed(() => import('@modules/wellbeing/ui/HelpPage'), 'HelpRoute')

function App() {
  const { t } = useTranslation()

  return (
    <BrowserRouter>
      <ScrollToTopOnNavigate />
      {/* UX-14: si una pantalla falla al pintarse, un aviso en lugar de una pantalla en blanco. */}
      <AppErrorBoundary>
        {/* Para las rutas sin layout (ayuda, página de categoría); las demás esperan dentro del suyo. */}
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
          <Route element={<SessionRoute />}>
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
            <Route path="/como-funciona" element={<HowItWorksRoute />} />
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
                  <ProtectedLayout>
                    <Home />
                  </ProtectedLayout>
                }
              />
              <Route
                path="/perfil"
                element={
                  <ProtectedLayout wide>
                    <AccountPage breadcrumbs={[{ label: t('breadcrumbs.inicio'), path: '/inicio' }, { label: t('breadcrumbs.miPerfil') }]} />
                  </ProtectedLayout>
                }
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
