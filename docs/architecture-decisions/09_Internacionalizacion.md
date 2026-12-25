# ADR-09: Internacionalización (i18n)

**Estado:** Aceptado
**Fecha:** 14 de septiembre de 2026
**Relacionado con:** [07_UI.md](07_UI.md), RNF-10

---

## 1. Librería: react-i18next

Se adopta **react-i18next** (sobre `i18next`) para cumplir RNF-10 (español e inglés como mínimo desde el lanzamiento). Es la opción estándar del ecosistema React, ya apuntada como candidata natural en el ADR de stack tecnológico.

- Config centralizada en [src/shared/ui/i18n/index.ts](../../src/shared/ui/i18n/index.ts) — vive en `shared/ui/` (no en `shared/infrastructure/`) porque es un problema de presentación, igual que `theme.ts`; nunca se importa desde `api/` (AGENTS.md).
- Catálogos de texto en `src/shared/ui/i18n/locales/{es,en}.json`, con los mismos namespaces que las páginas/módulos que los usan (`comun`, `breadcrumbs`, `landing`, `registro`, `login`, `olvidePassword`, `restablecerPassword`, `panel`).
- **El español va en el JavaScript inicial; el inglés, en su propio archivo**, que se descarga al elegirlo (desde el 24 dic. 2026: los dos idiomas eran unos 165 kB con gzip del arranque). Lo hace un *backend* mínimo de i18next en `i18n/index.ts` (`import()` del JSON, sin `i18next-http-backend` ni dependencias). `main.tsx` espera a `i18nReady` antes de pintar, para que quien eligió inglés no vea el español un instante; y cambiar de idioma tarda lo que tarda ese archivo la primera vez. Esperar con `.then()`, no con `await` de primer nivel: con este, el empaquetador partía el archivo de entrada en unos 50 y pesaba 30 kB más.

## 2. Sin detección automática del navegador

Se descarta `i18next-browser-languagedetector`. El idioma por defecto es **español** (coherente con el resto del proyecto), y el cambio de idioma es una acción explícita del usuario mediante el selector del `Header` ([src/shared/ui/components/Header.tsx](../../src/shared/ui/components/Header.tsx)) — la elección se recuerda en `localStorage`. Esto simplifica el comportamiento (nada de heurísticas sobre `navigator.language`) y hace el arranque determinista, lo cual también evita que el idioma del entorno de test (jsdom) cambie el idioma por defecto de las pantallas entre ejecuciones.

### 2.1 Textos que vienen de la base de datos: por id, no por columna

Los nombres y descripciones de las categorías no están en `es.json`/`en.json` (el admin las crea en tiempo de ejecución). Se guardan en la tabla `category_translations`, una fila por categoría del catálogo e idioma, y **la interfaz las resuelve por id**:

- Los datos de la API solo llevan `catalogId` (categorías del usuario, últimas puntuaciones, historial, recomendaciones); ningún DTO lleva un campo por idioma.
- `GET /api/categories/translations` devuelve todas las entradas del catálogo con sus traducciones (también las retiradas, para el historial). Se cachea con TanStack Query como el resto.
- `useCategoryLabel()` (`modules/categories/ui/categoryLabels.ts`) devuelve `categoryLabel(catalogId)` → `{ name, description, key }` en el idioma activo, con `DEFAULT_LOCALE` como reserva.
- Solo las páginas traducen; los componentes hoja (tarjetas, gráficos, botón de recomendación) reciben el texto ya resuelto.
- La lista de idiomas vive en un único sitio, `src/shared/domain/locales.ts` (`SUPPORTED_LOCALES`, `DEFAULT_LOCALE`), que usan el caso de uso de alta (exige todos los idiomas), el formulario y la tabla del admin. Añadir un idioma = añadirlo ahí, a los `.json` y a las categorías estándar; ni el esquema ni los DTO cambian.

### 2.2 Errores de la API: por código, nunca su texto

El campo `error` de una respuesta de la API es para quien lee los logs, no para la persona: va en un idioma fijo (los mensajes del dominio, en inglés; algunos de cuentas, en español). La interfaz nunca lo enseña. `apiErrorMessage` (`shared/ui/api/`) elige un texto traducido por el `code` (`CONFLICT`, `AUTHENTICATION_ERROR`, `RATE_LIMITED`…): cada pantalla pasa los códigos que tienen texto propio allí y su mensaje genérico para el resto. Una regla de ESLint impide escribir `data.error ?? …` en los componentes. Visto el 24 dic. 2026: la entrevista enseñaba «Only active categories can be scored».

## 3. Testing

- Un test de configuración (`tests/shared/ui/i18n.test.ts`) verifica: idioma inicial `es`, **paridad de claves** entre `es.json` y `en.json` (evita que una traducción quede a medias sin que ningún test lo note), y que `changeLanguage` traduce correctamente.
- `tests/setup.ts` importa `@shared/ui/i18n` como efecto secundario, igual que hace `main.tsx` en la app real, para que cualquier componente que use `useTranslation()` tenga el idioma listo en los tests sin repetir el import en cada archivo.
- Los tests de componentes existentes siguen buscando texto en español (idioma por defecto) sin cambios — la traducción no debía romper ninguna aserción existente, y así fue.
