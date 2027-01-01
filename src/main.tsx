import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { StyleProviders } from '@shared/ui/StyleProviders'
import { createQueryClient } from '@shared/ui/api/queryClient'
// La fuente (shared/ui/fonts.ts), solo con los pesos que se usan.
import '@fontsource/titillium-web/300.css'
import '@fontsource/titillium-web/400.css'
import '@fontsource/titillium-web/600.css'
import '@fontsource/titillium-web/700.css'
import './index.css'
import '@shared/ui/css/skin.css'
import { i18nReady } from '@shared/ui/i18n'
import App from './App.tsx'
import { reloadOnStaleChunk } from '@shared/ui/reloadOnStaleChunk'

const queryClient = createQueryClient()

window.addEventListener('vite:preloadError', (event) =>
  reloadOnStaleChunk(event, { storage: sessionStorage, reload: () => window.location.reload(), now: Date.now }),
)

// Quien eligió inglés espera a su archivo de textos (unos ms) en vez de ver el español un instante.
// Con `.then()` y no con `await` de primer nivel: con este, el empaquetador sacaba lo compartido del
// archivo de entrada a 50 archivos sueltos que comprimen peor (30 kB más).
void i18nReady.then(() => {
  // La canónica del HTML prerenderizado (scripts/prerender.mjs) vale para la página con la que se
  // entra; desde aquí la pone `PageMeta` en cada página pública y la quita al salir.
  document.head.querySelector('link[rel="canonical"]')?.remove()
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <StyleProviders>
          <App />
        </StyleProviders>
      </QueryClientProvider>
    </StrictMode>,
  )
})
