// Config de i18n (RNF-10: ES/EN desde el lanzamiento). El español va en el
// JavaScript inicial (idioma por defecto y de reserva); el inglés, en su propio
// archivo, que se descarga solo al elegirlo: los textos de los dos idiomas eran
// unos 165 kB con gzip del arranque (plan de la portada, fase 2).
//
// Decisión deliberada: sin detección automática del idioma del navegador
// (no se usa i18next-browser-languagedetector). El idioma por defecto es
// español, coherente con el resto del proyecto; el usuario cambia de idioma
// con el selector del Header y esa elección se recuerda en localStorage.
import i18n, { type BackendModule } from "i18next";
import { initReactI18next } from "react-i18next";
import es from "./locales/es.json";

const SAVED_LANGUAGE_KEY = "mylifemirror_idioma";

function readSavedLanguage(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(SAVED_LANGUAGE_KEY);
  } catch {
    return null;
  }
}

/** Carga bajo demanda los idiomas que no van en el arranque (hoy, solo el inglés). */
const lazyLocales: BackendModule = {
  type: "backend",
  init() {},
  read(language, _namespace, callback) {
    if (language !== "en") return callback(null, {});
    import("./locales/en.json").then(
      (module) => callback(null, module.default),
      (error: Error) => callback(error, false),
    );
  },
};

/**
 * Se resuelve cuando el idioma guardado está listo. `main.tsx` lo espera antes de pintar,
 * para que quien eligió inglés no vea el español ni un instante.
 */
export const i18nReady = i18n.use(lazyLocales).use(initReactI18next).init({
  resources: { es: { translation: es } },
  // Con recursos ya cargados (el español), sin esto no pediría el inglés al backend.
  partialBundledLanguages: true,
  lng: readSavedLanguage() ?? "es",
  fallbackLng: "es",
  interpolation: { escapeValue: false },
  // Sin esto, init() difiere la carga de recursos a un setTimeout: en tests
  // y en SSR el idioma inicial podría no estar listo de forma síncrona.
  initAsync: false,
});

/**
 * El atributo `lang` de la página sigue al idioma elegido: sin esto,
 * `index.html` declaraba siempre un idioma y los lectores de pantalla leían el
 * español con pronunciación inglesa.
 */
function syncDocumentLanguage(language: string) {
  if (typeof document !== "undefined") document.documentElement.lang = language;
}
syncDocumentLanguage(i18n.language);

i18n.on("languageChanged", (language) => {
  syncDocumentLanguage(language);
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SAVED_LANGUAGE_KEY, language);
  } catch {
    // localStorage puede fallar (modo privado, cuota agotada) — no es crítico.
  }
});

export default i18n;
