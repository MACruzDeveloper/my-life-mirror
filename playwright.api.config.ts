import { defineConfig, devices } from "@playwright/test";

/**
 * Tests E2E de extremo a extremo *con* `api/` (registro, entrevista, consentimiento,
 * borrado de cuenta…), contra un Supabase local en Docker, nunca contra el real.
 * Se lanzan con `npm run test:e2e:api` (scripts/e2e-api.mjs), que arranca y
 * vacía la base local y pasa sus variables. Los de solo frontend siguen en
 * playwright.config.ts (`npm run test:e2e`, dentro del pre-push).
 */
export default defineConfig({
  testDir: "./e2e/api",
  fullyParallel: true,
  // En GitHub Actions, un reintento: el runner es lento y algunas pantallas (el mapa de Aventura) tardan en
  // cargar la primera vez. Un test que pasa al reintentarlo sale como "flaky" en el informe: se ve, no se oculta.
  // En local, ninguno: un fallo intermitente hay que verlo.
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  // 60 s por test y 10 por espera, en GitHub y en local: los recorridos largos (compartir experiencias,
  // administración) rondan los 30-40 s, y con 4 procesos, Docker y Vite a la vez el servidor local va lento.
  // Con 30 y 5 fallaban a veces sin que fallara nada (PR a main del 18 oct.; en local, 24 dic.).
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: "http://localhost:5174",
    trace: "retain-on-failure",
    // La captura del momento del fallo, junto a la traza (en CI, dentro del informe que se guarda).
    screenshot: "only-on-failure",
    // `E2E_VIDEO=1 npm run test:e2e:api`: graba un vídeo de cada test en test-results/
    // (material para la demo o la memoria). Desactivado por defecto: ralentiza.
    video: process.env.E2E_VIDEO ? "on" : "off",
  },
  projects: [
    // En móvil, solo los recorridos donde la pantalla cambia algo (menú de la cabecera, entrevista y panel,
    // diálogos, la barra de guardar, el carrusel): los marcados con `{ tag: "@mobile" }`. Lo demás (reglas
    // del servidor, "sigue tras recargar") no depende del tamaño y basta con probarlo una vez, en escritorio.
    { name: "mobile", use: { ...devices["Pixel 7"] }, grep: /@mobile/ },
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: "npx vite --config vite.local.config.ts",
    url: "http://localhost:5174",
    // Caché de Vite propia: si no, re-empaquetar aquí rompe un `npm run dev:local` abierto (ver vite.config.ts).
    env: { VITE_CACHE_DIR: "node_modules/.vite-e2e-api" },
    // Nunca reutilizar un servidor ya abierto: podría no estar apuntando al Supabase local.
    reuseExistingServer: false,
  },
});
