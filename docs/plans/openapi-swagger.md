# Plan: documentación OpenAPI (Swagger) de la API

> Generado el 22 dic. 2026 y revisado el mismo día con el autor. Estado: **D0, D1 y D2 hechos** (22 y 23 dic.; 60 rutas, 105 operaciones, válido con `@redocly/cli lint`; la página comprobada con Playwright: sin peticiones externas ni avisos de la política de contenido). **La fase 2b, hecha el 28 dic.** (rama `fix/query-validation`). Queda «Más adelante»: publicarla.
> Tres PR a `develop`, en este orden: **D0** (seguridad de `logout` y `session`, rama `fix/handwritten-auth-handlers`), **D1** (fases 1 a 4: generar la documentación, rama `feature/openapi-docs`) y **D2** (fases 5 a 7: la página y los documentos, rama `feature/api-docs-page`). Un commit por fase. La fase 2b va aparte, más adelante.

## Cambios tras la revisión (22 dic.)

- **Tres PR, no una:** las plantillas de todos los controladores y la página juntas eran difíciles de revisar.
- **D0 primero:** `logout.ts` no comprueba el origen y `session.ts` responde a cualquier método (ver "Riesgos"). La fase 2 toca esos dos archivos, así que se arreglan antes.
- **Decisión 6:** C por ahora. Validar la query con Zod (fase 2b) cambia el comportamiento en 16 controladores: va en su propia PR, más adelante.
- **Decisión 8:** B. `openapi.json` no se sube a Git: la página lo genera al momento y el test de cobertura sigue vigilando que todo esté documentado. Al publicarlo, se generaría en el build.
- **Decisión 4:** ejemplos solo en 2 o 3 esquemas (login, register y assessments).

## Contexto y objetivo

Se quiere **enseñar y explicar cómo está hecha la API**:

1. `openapi.json` (OpenAPI 3.1) **generado** a partir de los esquemas Zod que ya validan cada controlador: nada escrito a mano dos veces. Un script en `scripts/` lo genera y un test avisa si un endpoint queda sin documentar.
2. Una página con Swagger UI para verla y probarla, **servida por la propia app** y **sin recursos externos**.
3. **Solo en local**, decidido el 22 dic.
4. Un apartado corto en ADR-03 que explique cómo está hecha la API y enlace a la página.

Restricciones comprobadas:

- **12 de 12 funciones.** Hay exactamente 12 `.ts` en `api/` (`find api -name '*.ts'`), y `scripts/check-api-types.mjs:34-38` falla si pasan de 12. **Nada de este plan añade un archivo a `api/` ni a `public/`.**
- **CSP sin CDN.** `vercel.json:16` fija `script-src 'self'`, `connect-src 'self' https://<proyecto>.supabase.co`, `style-src 'self' 'unsafe-inline'` e `img-src 'self' data: blob: …`. En local no se aplica: Vite no envía esa cabecera, porque `vite.config.ts` no tiene `server.headers`. Por eso el plan **pone la misma CSP en la página de documentación** (fase 5): así una petición externa se ve en local como un error de la consola.
- **Imports del servidor.** Todo lo que `api/` alcance usa `#shared/…`/`#modules/…` con extensión `.js` (AGENTS.md, apartado de prohibiciones; lo vigila `npm run check:api`).

---

## Inventario de endpoints

Cómo funciona hoy:

- `createRouter(prefix, routes)` (`src/shared/infrastructure/http/router.ts:14-27`) despacha por el último segmento de la URL y responde 404 si la acción no existe.
- `sessionHandler` (`src/shared/infrastructure/http/sessionHandler.ts:102-148`) hace estas comprobaciones en orden: método (405), origen en lo que no es GET (403), sesión (401), tamaño (413) y cuerpo con Zod (400). Después ejecuta el caso de uso y traduce el error con `STATUS_BY_CODE` (`sessionHandler.ts:69-77`): `NOT_FOUND` 404, `CONFLICT`/`CONSENT_REQUIRED` 409, `FORBIDDEN`/`AUTHENTICATION_ERROR` 403, `NOT_SHAREABLE` 422, y el resto 400. Lo inesperado es un 500.
- `publicHandler` (`src/shared/infrastructure/http/publicHandler.ts:43-93`) solo admite POST y hace este orden: 405, origen (403), tamaño (413), Zod (400) y tope de intentos (429 con `Retry-After`).
- `adminHandler` (`src/shared/infrastructure/http/handlers/admin/adminHandler.ts:19-31`) es una capa fina sobre `sessionHandler`.
- **Solo se valida con Zod el cuerpo** (`sessionHandler.ts:125-130`). El cuerpo nunca se lee en GET. Los parámetros de query se leen a mano con `query.get(...)`, sin esquema (17 operaciones, marcadas abajo con "query sin Zod").
- **No hay ningún esquema de respuesta.** Cada controlador devuelve el `Result` de su caso de uso, `{ ok: true }` si no hay valor (`sessionHandler.ts:137`), o una respuesta a medida con `reply(...)`.
- Hay **dos controladores escritos a mano**, sin plantilla: `accounts/logout.ts` y `accounts/session.ts`.

Abreviaturas: `H/` = `src/shared/infrastructure/http/handlers/`. "Sesión" = `sessionHandler`. "Admin" = sesión y además rol admin, que comprueba el caso de uso. "Pública" = `publicHandler`.

**Recuento: 12 funciones, 60 rutas y unas 107 operaciones** (contadas a mano; el test de la fase 4 dará la cifra exacta).

| Función (`api/`) | Método | Ruta | Acceso | Esquema de entrada | Respuesta (sin esquema hoy) | Archivo |
|---|---|---|---|---|---|---|
| `accounts/[action].ts` | POST | `/api/accounts/ai-ideas` | Sesión | body `AiIdeasSchema` | Result de `setAiIdeas`; 409 a medida | `H/accounts/ai-ideas.ts:4` |
| 〃 | POST | `/api/accounts/ai-suggestions` | Sesión | body `AiSuggestionsSchema` | Result; 409 a medida | `H/accounts/ai-suggestions.ts:4` |
| 〃 | POST | `/api/accounts/delete-account` | Sesión | body `DeleteAccountSchema` | `{ deleted: true }` y borra las cookies | `H/accounts/delete-account.ts:6` |
| 〃 | GET | `/api/accounts/export-data` | Sesión | — | JSON descargable (`Content-Disposition`); 400 a medida | `H/accounts/export-data.ts` |
| 〃 | POST | `/api/accounts/login` | Pública (tope `login`) | body `LoginSchema` | `{ id, email }` y `Set-Cookie`; 401 a medida | `H/accounts/login.ts:7` |
| 〃 | POST | `/api/accounts/logout` | Pública, **a mano** | — | `{ ok: true }` y borra las cookies | `H/accounts/logout.ts` |
| 〃 | GET, POST | `/api/accounts/profile` | Sesión | POST body `UpdateProfileSchema` | GET: perfil o `null`; POST: Result | `H/accounts/profile.ts:8` |
| 〃 | POST | `/api/accounts/register` | Pública (tope `register`) | body `RegisterSchema` | `201 { id, email, sesionIniciada }`; 400 `EMAIL_NOT_ACCEPTED` | `H/accounts/register.ts:7` |
| 〃 | POST | `/api/accounts/request-password-reset` | Pública | body `Schema` | `{ mensaje }` | `H/accounts/request-password-reset.ts:6` |
| 〃 | POST | `/api/accounts/reset-password` | Pública | body `Schema` | Result; 401 a medida | `H/accounts/reset-password.ts:6` |
| 〃 | cualquiera (no comprueba el método) | `/api/accounts/session` | Opcional, **a mano** | — | `{ autenticado: false }` o `{ autenticado, email, name, avatarKey, rol, aiIdeasAvailable }` | `H/accounts/session.ts` |
| `admin/[action].ts` | GET | `/api/admin/users` | Admin | — | Result de `listUsers` | `H/admin/users.ts` |
| 〃 | GET | `/api/admin/audit` | Admin | — | Result de `listAudit` | `H/admin/audit.ts` |
| 〃 | GET, POST, PATCH, DELETE | `/api/admin/videos` | Admin | POST `AddSchema`; PATCH `UpdateSchema`; DELETE query `id` sin Zod | POST 201; DELETE `{ deleted: true }` | `H/admin/videos.ts:9-17` |
| 〃 | GET, POST, PATCH | `/api/admin/landings` | Admin | POST `UploadSchema`; PATCH `UpdateSchema` | POST 201 | `H/admin/landings.ts:6-14` |
| 〃 | POST | `/api/admin/user-role`, `user-suspend`, `user-reactivate`, `user-delete`, `user-email`, `user-name`, `user-create`, `user-recovery` | Admin | `z.object(...)` sin nombre, uno por acción | Result de `AdminUserActions` | `H/admin/userActions.ts:10-64` |
| `admin/categories/index.ts` | GET, POST, DELETE | `/api/admin/categories` | Admin | POST `AddSchema`; DELETE body `DeleteSchema` | POST 201 | `api/admin/categories/index.ts:7-12` |
| `admin/categories/retire.ts` | POST, DELETE | `/api/admin/categories/retire` | Admin | body `RetireSchema` (en los dos) | `{ retired: boolean }` | `api/admin/categories/retire.ts:7` |
| `agenda/[action].ts` | GET, POST, DELETE | `/api/agenda/events` | Sesión | POST `AddEventSchema`; DELETE query `id` sin Zod | POST 201; DELETE `{ deleted: true }` | `H/agenda/events.ts:7` |
| 〃 | GET, POST, DELETE | `/api/agenda/trips` | Sesión | POST `AddTripSchema`; DELETE query `id` | POST 201 | `H/agenda/trips.ts:5` |
| 〃 | GET, POST, DELETE | `/api/agenda/milestones` | Sesión | GET query `category`; POST `AddMilestoneSchema`; DELETE query `id` | POST 201 | `H/agenda/milestones.ts:6` |
| 〃 | GET, POST, PATCH, DELETE | `/api/agenda/favorites` | Sesión | POST `AddFavoriteSchema`; PATCH `SetLastMetSchema`; DELETE query `id` | POST 201; 409 sin consentimiento | `H/agenda/favorites.ts:7-18` |
| 〃 | GET, POST, PATCH, DELETE | `/api/agenda/finances` | Sesión | POST `FinanceEntrySchema`; PATCH `UpdateFinanceEntrySchema`; DELETE query `id` | POST 201 | `H/agenda/finances.ts:9-20` |
| 〃 | GET, POST, PATCH, DELETE | `/api/agenda/learning` | Sesión | POST `LearningGoalSchema`; PATCH `UpdateLearningGoalSchema`; DELETE query `id` | POST 201 | `H/agenda/learning.ts:7-15` |
| 〃 | GET, POST | `/api/agenda/sport` | Sesión | POST `SportProfileSchema` (unión de literales) | GET: perfil o `null` | `H/agenda/sport.ts:5` |
| 〃 | GET, POST, DELETE | `/api/agenda/adventure` | Sesión | POST `WishSchema`; DELETE query `activity` | POST 201 | `H/agenda/adventure.ts:4` |
| 〃 | GET, POST, DELETE | `/api/agenda/hobbies` | Sesión | POST `MarkSchema`; DELETE query `hobby` | — | `H/agenda/hobbies.ts:5` |
| 〃 | GET, POST | `/api/agenda/relationship` | Sesión | POST `ProfileSchema` | 409 sin Pareja activa | `H/agenda/relationship.ts:5` |
| 〃 | GET, POST | `/api/agenda/family` | Sesión | POST `ProfileSchema` | GET: o `null` | `H/agenda/family.ts:5` |
| 〃 | GET, POST, DELETE | `/api/agenda/dates` | Sesión | POST `AddDateSchema`; DELETE query `id` | POST 201 | `H/agenda/dates.ts:6` |
| 〃 | GET, POST | `/api/agenda/volunteering` | Sesión | POST `ProfileSchema` | — | `H/agenda/volunteering.ts:5` |
| 〃 | GET, POST | `/api/agenda/footprint` | Sesión | POST `FootprintSchema` | — | `H/agenda/footprint.ts:7` |
| 〃 | GET, POST | `/api/agenda/health` | Sesión | POST `HealthHabitsSchema` | — | `H/agenda/health.ts:7` |
| 〃 | GET, POST | `/api/agenda/sleep` | Sesión | POST `SleepRitualSchema` | — | `H/agenda/sleep.ts:5` |
| 〃 | GET, POST, PATCH, DELETE | `/api/agenda/counters` | Sesión | POST `StartSchema`; PATCH `SlipSchema`; DELETE query `habit` | DELETE `{ deleted: true }` | `H/agenda/counters.ts:5-11` |
| 〃 | GET, POST | `/api/agenda/work` | Sesión | POST `WorkProfileSchema` (`partialRecord` y `.refine`) | — | `H/agenda/work.ts:5-15` |
| `assessments/history.ts` | GET | `/api/assessments/history` | Sesión | — | Result de `getAssessmentHistory` | `api/assessments/history.ts` |
| `assessments/index.ts` | GET, POST | `/api/assessments` | Sesión | POST `RecordAssessmentsSchema` | POST `reply(201, { recorded, latest?, recommendations? })` | `api/assessments/index.ts:7-17` |
| `categories/[action].ts` | POST | `/api/categories/activate` | Sesión | `ActivateCategorySchema` | 409 `CONSENT_REQUIRED` | `H/categories/activate.ts:6` |
| 〃 | POST | `/api/categories/deactivate` | Sesión | `DeactivateCategorySchema` | — | `H/categories/deactivate.ts:5` |
| 〃 | POST | `/api/categories/experience` | Sesión | `SetExperienceSchema` | — | `H/categories/experience.ts:5` |
| 〃 | POST | `/api/categories/difficulties` | Sesión | `SetDifficultiesSchema` | — | `H/categories/difficulties.ts:5` |
| 〃 | GET, POST, PATCH, DELETE | `/api/categories/diary` | Sesión | POST `AddExperienceSchema`; PATCH `ShareSchema` (`discriminatedUnion`); DELETE query `id` | DTO `toDto` (`diary.ts:19-28`); 422 `NOT_SHAREABLE` | `H/categories/diary.ts:7-16` |
| 〃 | GET | `/api/categories/landing` | Sesión | query `category` sin Zod | Result de `getLandingContent` | `H/categories/landing.ts` |
| 〃 | GET, POST | `/api/categories/shared` | Sesión | GET query `categoryId`, `locale`; POST `ReportSchema` | POST `{ reported: true }` | `H/categories/shared.ts:6` |
| 〃 | GET | `/api/categories/translations` | Sesión | — | catálogo de etiquetas | `H/categories/translations.ts` |
| 〃 | GET | `/api/categories/videos` | Sesión | query `category`, `locale` | Result de `listInspirationVideos` | `H/categories/videos.ts` |
| `categories/index.ts` | GET | `/api/categories` | Sesión | — | Result de `listCategories` | `api/categories/index.ts` |
| `consent/grant.ts` | POST | `/api/consent/grant` | Sesión | `GrantConsentSchema` | `{ ok: true }` | `api/consent/grant.ts:7` |
| `recommendations/[action].ts` | POST | `/api/recommendations/personalize` | Sesión | `PersonalizeSchema` | Result (nunca error por la IA) | `H/recommendations/personalize.ts:5` |
| 〃 | GET, POST | `/api/recommendations/reactions` | Sesión | POST `SetReactionSchema` | — | `H/recommendations/reactions.ts:6` |
| 〃 | POST | `/api/recommendations/suggest-options` | Sesión | `SuggestSchema` | — | `H/recommendations/suggest-options.ts:5` |
| `recommendations/index.ts` | GET | `/api/recommendations` | Sesión | — | Result de `listRecommendations` | `api/recommendations/index.ts` |

### Qué impide hoy convertir los esquemas

Comprobado ejecutando `z.toJSONSchema` con la versión instalada (`zod@4.6.7`) y esquemas con la misma forma:

- **`.transform()`, `.pipe()`, `.preprocess()`, `z.custom()`, `z.date()` o `z.coerce`:** no hay ninguno. `grep` en `api/` y `src/shared/infrastructure/http/` solo encuentra el `.refine` de `work.ts:13`.
- **`.refine`** (`H/agenda/work.ts:10-14`) se **ignora en silencio**: sale `{ type: "string", maxLength: 40 }`. Se propone cambiarlo por `z.enum(DREAM_JOBS.map(j => j.key))`, que valida lo mismo y se documenta como `enum` (fase 1).
- **`z.partialRecord(z.enum(...), …)`** (`work.ts:9`) se convierte en `propertyNames` con `enum` más `additionalProperties`. Es válido en JSON Schema 2020-12 y, por tanto, en OpenAPI 3.1.
- **`z.discriminatedUnion`** (`diary.ts:13`) se convierte en `oneOf` con `const`.
- **La unión de literales** (`sport.ts:7`) se convierte en `anyOf` con `const`.
- **`.nullable()`** da `type: ["string", "null"]` (3.1; no hace falta el `nullable` de 3.0). **`.strict()`** (`landings.ts:13`) da `additionalProperties: false`.
- **`io: "input"` es necesario en todos.** Con la opción por defecto (`"output"`), cada `z.object` sale con `additionalProperties: false`, y eso es falso para la entrada: Zod quita las claves de más, no las rechaza. Con `"input"` no se añade.
- **Ninguno está exportado, y no hace falta exportarlos** con el diseño de la fase 2: el esquema llega al generador a través del propio handler. Así no se reorganiza nada.
- `z.toJSONSchema` añade `"$schema": "https://json-schema.org/draft/2020-12/schema"` en la raíz. Se quita: OpenAPI 3.1 ya usa ese dialecto por defecto.

### Incoherencias que el generador sacaría mal

- `api/assessments/index.ts:28`: la acción POST no declara `status`, así que la plantilla cree que es 200, pero responde `reply(201, …)` (`:42`). **Hay que añadir `status: 201`.** No cambia el comportamiento, porque `reply` ya manda.
- `H/accounts/register.ts:23`: `publicHandler` sin `status`, que por defecto es 200, aunque responde `reply(201, …)` (`:39`). **Hay que añadir `status: 201`.**
- Los dos controladores escritos a mano (`logout.ts` y `session.ts`) no pasan por ninguna plantilla, así que **no se describen solos**. Se envuelven a mano (fase 2).

---

## Decisiones pendientes

### 1. Swagger UI o Scalar

Comprobado el 22 dic. descargando los paquetes de unpkg a una carpeta temporal y buscando en ellos:

| | **Swagger UI** (`swagger-ui-dist@5.36.0`, Apache-2.0) | **Scalar** (`@scalar/api-reference@1.89.0`, MIT) |
|---|---|---|
| Peso del JS | `swagger-ui-bundle.js`: 1,8 MB (475 kB con gzip), más el CSS | `standalone.js`: 4,9 MB (1,4 MB con gzip); paquete de 55 MB |
| Sin CDN | Sí. `index.html` carga tres `<script src>` y la configuración va en `swagger-initializer.js`, sin script en línea. Solo tiene una llamada externa por defecto: `validatorUrl: "https://validator.swagger.io/validator"`, que se apaga con `validatorUrl: null`. El único `new Function` es una alternativa de webpack que no se ejecuta en navegadores actuales (`globalThis` existe). | Sí, con bastante configuración. Por defecto usa `proxyUrl` `https://proxy.scalar.com`, el **agente de IA viene activado en `localhost`** (`agent: { disabled: true }` para quitarlo), y también hay que fijar `mcp`, `telemetry: false` y `showDeveloperTools: "never"`. Mete los estilos con un `<style>` (lo permite `'unsafe-inline'`). |
| "Try it out" | Sí, con `fetch` al mismo origen | Sí, con un cliente más cómodo |
| Aspecto | Clásico, el que se reconoce como "Swagger" | Más moderno, con tema oscuro |
| Cookie | No puede poner cookies ("Cookie authentication is currently not supported for 'try it out' requests", documentación de Swagger). Usa las que ya tiene el navegador. | Igual: depende de las cookies del navegador o de `customFetch` |

**Recomendación: Swagger UI.** Pesa un tercio, solo hay que apagar una llamada externa (frente a cuatro), el encargo dice "Swagger" y es lo que se reconoce al enseñarlo. Scalar queda como alternativa si un día se publica y el aspecto importa más.

### 2. Cómo servir la página en local sin función nueva

| Opción | Pros | Contras |
|---|---|---|
| **A. Plugin de Vite solo para desarrollo** (`apply: "serve"`) en `vite.local.config.ts`, en `/api-docs/` | Mismo origen que `api/`, así que la cookie `sesion` viaja sola y `isCrossOrigin` (`requestChecks.ts:15-26`) no la frena. Funciona contra el **Supabase local** (`assertLocalSupabase`, `e2e/support/apiDevServer.ts:46-56`): "Try it out" nunca toca datos reales. No entra en `vite build`: ni función ni archivo en `dist/`. Sigue el patrón que ya existe (`vercelApiRoutes`). | Hace falta Docker (`npm run dev:local`) |
| B. Archivos estáticos en `public/api-docs/` | Sin código | `public/` se copia a `dist/`: se **publicaría en producción**, y eso va contra "solo en local" |
| C. Servidor propio en `scripts/` en otro puerto | Independiente | Otro origen: los POST con `Origin` de otro puerto reciben 403 (`isCrossOrigin`) y harían falta CORS y credenciales |
| D. Ruta de React (`/docs/api`) con `swagger-ui-react` | Integrada | Mete una dependencia pesada en el bundle de la app y obliga a excluirla en producción |

**Recomendación: A**, en `/api-docs/`. No empieza por `/api/`, así que `vercelApiRoutes` la deja pasar (`apiDevServer.ts:90`), y no choca con ninguna ruta de `src/App.tsx`.

### 3. Cómo probar con la cookie `sesion`

Así es la cookie (`src/shared/infrastructure/cookies.ts:12-19`): `sesion` (una hora, `Path=/`) y `sesion_renovar` (dos días, `Path=/api`), las dos con `HttpOnly; Secure; SameSite=Lax`. El navegador acepta `Secure` en `http://localhost` (contexto seguro), y lo demuestra que `npm run dev:local` ya funciona en `http://localhost:5175`.

| Opción | Pros | Contras |
|---|---|---|
| **A. La sesión la pone el navegador:** iniciar sesión en la app (`/login`, misma pestaña o misma ventana) o con "Try it out" en `POST /api/accounts/login` desde la propia página. Las llamadas siguientes llevan la cookie solas (`fetch` al mismo origen usa `credentials: "same-origin"`). | Cero código. Prueba el recorrido real (la renovación de SEC-05 incluida). | El botón "Authorize" de Swagger no sirve para la cookie: hay que explicarlo en la descripción |
| B. Pegar el token en "Authorize" (`apiKey` en cabecera) | Cómodo | La API no lee cabeceras, solo la cookie: habría que tocar `sessionHandler`. Además, el token es `HttpOnly` a propósito: no se puede copiar (ADR-06) |
| C. `requestInterceptor` que añada la cookie | — | Los navegadores prohíben poner la cabecera `Cookie` desde JS |

**Recomendación: A.** En el documento se declara `components.securitySchemes.sesion = { type: "apiKey", in: "cookie", name: "sesion" }`, con el nombre importado de `SESSION_COOKIE`. Las operaciones con sesión llevan `security: [{ sesion: [] }]` y las públicas `security: []`. Queda como documentación, y `info.description` explica los dos pasos. Para probar lo de administración se usa la cuenta admin **local** que crea `scripts/local-accounts.mjs`.

### 4. Qué ejemplos incluir y dónde

| Opción | Pros | Contras |
|---|---|---|
| A. Ninguno escrito: Swagger UI genera uno a partir del esquema (`"string"`, `0`…) | Cero mantenimiento, cero riesgo de datos reales | Poco expresivo (`categoryId: "string"`) |
| **B. `.meta({ description, examples })` en el propio esquema, solo en los que lo merecen** (login, register, assessments, events, diary), y el generador **comprueba cada ejemplo con `schema.safeParse`** | Junto al esquema, sin duplicar. Un ejemplo que se queda viejo rompe el test | Toca los archivos de los controladores |
| C. Archivo aparte `openapi/examples.ts` por ruta | Controladores intactos | Duplica la estructura y puede desincronizarse |

**Recomendación: B**, solo en login, register y assessments (revisión del 22 dic.), con estas reglas:

- Emails con `@example.org` (RFC 2606).
- **Nunca `demo@example.com` ni `admin@example.com`.** `demo@example.com` es la cuenta de prueba que `npm run demo:reset -- --yes` crea **en producción** (`scripts/demo-reset.mjs:10`, `DEMO_USER_EMAIL` por defecto), y `admin@example.com` la de administración local.
- Contraseñas inventadas, que no sean ni `LOCAL_PASSWORD` (`scripts/local-accounts.mjs:7`) ni la de `DEMO_USER_PASSWORD`.
- Nombres como "Persona de ejemplo" y UUID con forma de ejemplo (`00000000-0000-4000-8000-000000000001`).
- Sin textos de categorías sensibles (Pareja, Salud) que parezcan personales.
- **No usar `id` en `.meta()`**: registraría el esquema con nombre en `z.globalRegistry`, que es global, y `dev:local` vuelve a cargar los módulos en cada petición (`apiDevServer.ts:105`). Los nombres de los componentes los pone el generador.

### 5. Cómo documentar las respuestas

| Opción | Pros | Contras |
|---|---|---|
| **A. Primera fase genérica:** el código de éxito real (`action.status`) con `schema: {}` y una descripción, más las respuestas de error comunes con un esquema `ErrorBody` compartido, y la tabla `STATUS_BY_CODE` generada en `info.description` | Sin duplicar nada. Cierto (lo que da la plantilla es lo que pasa). Rápido | Swagger no enseña la forma del éxito (se ve al probar) |
| B. `response?: ZodType` opcional en `action()`, solo para documentar, en unos pocos endpoints que sirven de ejemplo (`session`, `login`, `register`, `assessments` POST), y un test por cada uno que pase la respuesta real del controlador por su esquema | Ejemplo didáctico completo | Esquemas nuevos que hay que mantener. Solo es fiable con su test |
| C. Generar desde los tipos de TypeScript (`ts-json-schema-generator`) | Completo | Dependencia nueva y una segunda fuente de verdad, contra la idea de "Zod como fuente" |

**Recomendación: A ahora.** **B más adelante**, si al enseñarla se echa de menos, empezando por `session` y `login`.

`ErrorBody` es `z.object({ error: z.string(), code: z.string().optional(), reason: z.string().optional(), rules: z.array(z.string()).optional() })`, con la forma de `errorResponse` (`sessionHandler.ts:80-82`). Un test comprueba que `errorResponse(...)` siempre la cumple, así que no puede divergir.

### 6. Parámetros de query (17 operaciones sin esquema)

| Opción | Pros | Contras |
|---|---|---|
| **A. `query?: ZodObject` en `action()`, que `sessionHandler` valida (400 si falla), igual que el cuerpo** | Zod también es la fuente de verdad de la query. Se documenta sola. Cumple la regla de `.max()` en todo texto (AGENTS.md) y sustituye a los `.slice(0, 40)` | **Cambia el comportamiento:** hoy un `id` vacío llega al caso de uso, que suele responder 404; con esto sería 400. Toca 16 controladores y `sessionHandler.test.ts` |
| B. `query` en `action()` solo para documentar, sin validar | Sin cambio de comportamiento | Un esquema que no valida puede mentir |
| C. Nada por ahora; se cuentan en la `description` | Cero cambios | 17 operaciones sin documentar en "Try it out" |

**Decidido el 22 dic.: C por ahora.** A, más adelante y en su propia PR (fase 2b), con su test en `sessionHandler.test.ts`. Por confirmar con el autor: el cliente nunca manda un `id` vacío. Se puede comprobar con `grep -rn "?id=\|?category=\|?habit=\|?hobby=\|?activity=" src/modules/*/ui`.

### 7. Cómo asociar cada endpoint con su esquema sin duplicar

| Opción | Pros | Contras |
|---|---|---|
| **A. Las plantillas se describen solas:** `sessionHandler`, `publicHandler` y `createRouter` cuelgan del handler que devuelven una descripción (ruta, métodos, esquemas y estado). El generador importa `api/*.ts` y la recorre | Cero duplicación: lo que se documenta es lo que se ejecuta. Un endpoint nuevo hecho con plantilla queda documentado sin hacer nada. Los esquemas no se exportan | Toca las tres plantillas (unas 20 líneas) |
| B. Registro aparte (`openapi/routes.ts`) con ruta → esquema exportado | No toca las plantillas | Duplica la tabla de rutas y hay que exportar unos 60 esquemas. Lo que se olvide no se nota |
| C. Analizar el código fuente (AST) | No toca nada | Frágil y complicado |

**Recomendación: A.**

### 8. ¿Se sube `openapi.json` a Git?

| Opción | Pros | Contras |
|---|---|---|
| **A. Sí, en `docs/api/openapi.json`**, con un test que falla si no está al día | Cada PR enseña en el diff cómo cambia la API. Se puede leer sin arrancar nada | Hay que regenerarlo (`npm run docs:api`) cuando cambia un esquema. El repositorio es **público** (`gh repo view`), aunque el documento no revela nada que no esté ya en el código |
| B. No (`.gitignore`): solo se genera al pedirlo, y la página lo genera en vivo | Nada que mantener al día | No hay diff de la API en las PR |

**Decidido el 22 dic.: B.** Con A, cada cambio de un esquema obligaba a regenerarlo o el pre-push fallaba. `npm run docs:api` lo sigue escribiendo cuando se pida, en `docs/api/openapi.json`, ignorado en `.gitignore`.

### 9. Descripción de cada operación

**Recomendación:** un campo opcional `summary` en `action()` y en `publicHandler()`, con una línea en español sacada del JSDoc que ya tiene cada controlador. Si falta, el resumen es `GET /api/…`. Se rellenan todos en la fase 1: son unas 107 líneas mecánicas. La alternativa es no ponerlo: Swagger enseña la ruta, pero explica poco, y el objetivo es explicar.

---

## Fases de implementación

TDD (AGENTS.md): en cada fase, primero el test y comprobar que falla. Después, el código mínimo para que pase.

### Fase 1. Preparar los esquemas

**Objetivo:** que los esquemas existentes se conviertan bien y que lo que se vaya a documentar esté en ellos.

**Archivos:** `H/agenda/work.ts`, `api/assessments/index.ts`, `H/accounts/register.ts`, y los handlers que lleven ejemplos (decisión 4).

- [ ] `H/agenda/work.ts:10-14`: cambiar `.string().max(40).refine((key) => DREAM_JOBS.some(...))` por `z.enum(DREAM_JOBS.map((job) => job.key) as [string, ...string[]])`. Comprobar el tipo de `DREAM_JOBS` en `src/modules/work/domain/WorkProfile.ts`: si ya hay una lista `as const` de claves, usarla. Hacer pasar los tests existentes de Trabajo (`npx vitest run tests/modules/work`).
- [ ] `api/assessments/index.ts:28`: añadir `status: 201,` a la acción POST.
- [ ] `H/accounts/register.ts:23`: añadir `status: 201,` a `publicHandler({...})`.
- [ ] Añadir `.meta({ description, examples })` solo a: `LoginSchema`, `RegisterSchema` y `RecordAssessmentsSchema`. Seguir las reglas de la decisión 4 y no poner `id`. Ejemplo:
  ```ts
  const LoginSchema = z.object({ … }).meta({
    description: "Email y contraseña. La respuesta nunca dice cuál de los dos falla (SEC-01).",
    examples: [{ email: "persona@example.org", password: "Ejemplo-inventado-2026" }],
  });
  ```
- [ ] `npm run typecheck && npm run check:api`.

**Aceptación:** `npm run test` en verde. Ningún esquema de `api/` ni de `H/` usa `.refine`, `.transform`, `.pipe` ni `z.date`. Se comprueba con:

```bash
grep -rnE "\.(refine|transform|pipe|preprocess)\(|z\.(date|custom|coerce)" api src/shared/infrastructure/http
```

y no debe devolver nada.

### Fase 2. Registro de rutas: las plantillas se describen solas

**Objetivo:** que cada handler que devuelve una plantilla lleve su descripción, sin que nada se escriba dos veces.

**Archivos nuevos:** `src/shared/infrastructure/http/apiDescription.ts` y `tests/shared/infrastructure/http/apiDescription.test.ts`.

**Archivos que cambian:** `router.ts`, `sessionHandler.ts`, `publicHandler.ts`, `H/accounts/logout.ts`, `H/accounts/session.ts`, `tests/shared/infrastructure/router.test.ts`, `tests/shared/infrastructure/http/sessionHandler.test.ts` y `publicHandler.test.ts`.

- [ ] Test primero: `createRouter("/api/x/", { a })` expone `{ kind: "router", prefix, routes }`. `sessionHandler({ route, GET: action({...}), POST: action({ schema, status: 201 }) })` expone dos operaciones con `access: "session"`, el `body` en POST y no en GET, y el `status`. `publicHandler` expone POST con `access: "public"` y `rateLimited: true` cuando tiene `limit`.
- [ ] Crear `apiDescription.ts`. Lo alcanza `api/`, así que los imports son relativos con `.js`, solo `import type` de Zod y no puede haber *parameter properties*:
  ```ts
  import type { z } from "zod";
  import type { HttpHandler } from "./router.js";

  export type ApiMethod = "GET" | "POST" | "PATCH" | "DELETE";
  export type ApiAccess = "session" | "public" | "optional";

  export interface OperationDescription {
    readonly method: ApiMethod;
    readonly access: ApiAccess;
    readonly status: number;
    readonly summary?: string;
    readonly body?: z.ZodTypeAny;
    readonly query?: z.ZodTypeAny;
    readonly rateLimited?: boolean;
  }
  export type ApiDescription =
    | { readonly kind: "endpoint"; readonly route: string; readonly operations: readonly OperationDescription[] }
    | { readonly kind: "router"; readonly prefix: string; readonly routes: Readonly<Record<string, HttpHandler>> };

  const DESCRIPTION = Symbol.for("mylifemirror.apiDescription");

  /** Cuelga la descripción del handler para la documentación (OpenAPI); no cambia lo que hace. */
  export function documentHandler<H extends HttpHandler>(handler: H, description: ApiDescription): H {
    Object.defineProperty(handler, DESCRIPTION, { value: description });
    return handler;
  }

  export function documentationOf(handler: HttpHandler): ApiDescription | undefined {
    return (handler as { [DESCRIPTION]?: ApiDescription })[DESCRIPTION];
  }
  ```
- [ ] `router.ts`: guardar la función en una constante y devolver `documentHandler(fn, { kind: "router", prefix, routes })`.
- [ ] `sessionHandler.ts`:
  - [ ] Añadir `summary?: string` a `SessionAction` y a los dos tipos de `action()` (`:54-64`), y pasarlo.
  - [ ] Exportar `STATUS_BY_CODE` (`:69`) para el generador.
  - [ ] Al final, devolver:
    ```ts
    documentHandler(handler, {
      kind: "endpoint",
      route: options.route,
      operations: METHODS.flatMap((method) => {
        const a = options[method];
        return a
          ? [{ method, access: "session" as const, status: a.status, summary: a.summary, body: method === "GET" ? undefined : a.schema }]
          : [];
      }),
    })
    ```
  - [ ] `body` es `undefined` en GET porque la plantilla no lo lee (`:125`).
- [ ] `publicHandler.ts`: añadir `summary?: string` a las opciones y devolver `documentHandler(handler, { kind: "endpoint", route: options.route, operations: [{ method: "POST", access: "public", status: options.status ?? 200, summary: options.summary, body: options.schema, rateLimited: options.limit !== undefined }] })`.
- [ ] `H/accounts/logout.ts`: exportar `documentHandler(handler, { kind: "endpoint", route: "/api/accounts/logout", operations: [{ method: "POST", access: "public", status: 200, summary: "Cerrar sesión: borra las dos cookies" }] })`.
- [ ] `H/accounts/session.ts`: igual, con `method: "GET"`, `access: "optional"` y el resumen "¿Hay sesión? Devuelve `autenticado` y, si la hay, email, nombre, avatar y rol".
  - **Por confirmar:** este handler responde a cualquier método. Se documenta solo GET, que es lo que usa `SessionContext`.
- [ ] Añadir `summary` a cada `action(...)` y a cada `publicHandler(...)` (decisión 9).
- [ ] `npm run test && npm run typecheck && npm run check:api`. `check:api` debe seguir diciendo "12 funciones".

#### Fase 2b (más adelante, PR propia). Query con Zod

> **Hecha el 28 dic.**, con un cambio sobre lo previsto: `query` ya no es un `URLSearchParams`, sino el objeto que deja pasar el esquema (sin esquema, `undefined`). Así no se puede volver a leer la query a mano: el compilador lo impide. Son 19 operaciones (salieron dos nuevas desde el plan: `ai-spend` y `decisions`), en `sessionHandler` y en `publicReadHandler`; los parámetros comunes, en `querySchemas.ts`. El cliente nunca manda un `id` vacío (comprobado con el `grep` de abajo y con `npm run test:e2e:api`). La lista de abajo queda como registro.

**Archivos:** `sessionHandler.ts`, `tests/shared/infrastructure/http/sessionHandler.test.ts`, y los 16 controladores con `query.get`.

- [ ] Test: un `action({ query: z.object({ id: z.string().min(1).max(100) }), execute })` con `?id=` vacío da 400 "Petición mal formada", y con `?id=abc` el `execute` recibe `params.id === "abc"`.
- [ ] En `action()`, añadir `query?: S2` y en `ActionInput` añadir `params: z.infer<S2>`. En la plantilla:
  ```ts
  const parsed = handlerAction.query?.safeParse(Object.fromEntries(query))
  ```
  Si falla, se responde 400 (después de la sesión, como el cuerpo). Se mantiene `query: URLSearchParams` por compatibilidad.
- [ ] Añadir `query` a la descripción de la operación.
- [ ] Migrar uno a uno. Estos son los sitios (`grep -rn "query.get(" src/shared/infrastructure/http`):
  - `admin/videos.ts:33` (`id`)
  - `agenda/adventure.ts:16` (`activity`, max 40)
  - `agenda/counters.ts:26` (`habit`, max 40)
  - `agenda/dates.ts:25` (`id`, max 40)
  - `agenda/events.ts:25`
  - `agenda/favorites.ts:33`
  - `agenda/finances.ts:35`
  - `agenda/hobbies.ts:18` (`hobby`, max 40)
  - `agenda/learning.ts:30`
  - `agenda/milestones.ts:21` (`category`) y `:25` (`id`)
  - `agenda/trips.ts:23`
  - `categories/diary.ts:49`
  - `categories/landing.ts:9` (`category`)
  - `categories/shared.ts:16` (`categoryId`, `locale`)
  - `categories/videos.ts:10` (`category`, `locale`)

  Cada texto lleva `.max()` (`MAX_ID_LENGTH` o el `40` que hoy aplica `slice`).
- [ ] `npm run test:e2e:api`: toca recorridos importantes (borrar, landing, compartidas).

**Aceptación de la fase 2:** todos los tests en verde y `check:api` en verde con 12 funciones. `documentationOf(default)` de cada `api/*.ts` devuelve algo. Esto último lo comprueba la fase 4.

### Fase 3. Generador `buildOpenApiDocument` y script `npm run docs:api`

**Objetivo:** pasar de las descripciones a un `openapi.json` 3.1 con un solo comando.

**Archivos nuevos:**

- `src/shared/infrastructure/http/openapi/buildOpenApiDocument.ts`: función pura. **No** la alcanza `api/`, pero se escribe igual con imports `#shared/…js` para que funcione también desde el *runner* de Vite.
- `tests/shared/infrastructure/http/openapi/buildOpenApiDocument.test.ts`.
- `scripts/generate-openapi.mjs`: `.mjs` como el resto de `scripts/`. Node no resuelve `#shared/…js` hacia `.ts`, así que carga el TypeScript con Vite, igual que `scripts/demo-reset.mjs:62-75`.
**Archivos que cambian:** `package.json`, con el script `"docs:api": "node scripts/generate-openapi.mjs"`, y `.gitignore`, con `docs/api/` (decisión 8).

- [ ] Tests primero, con handlers de mentira:
  - [ ] Un router con una acción con plantilla da su `path` con el `prefix` más la clave.
  - [ ] Un handler **sin descripción** hace que `buildOpenApiDocument` lance `Error` con la lista de archivos o acciones sin documentar.
  - [ ] Una acción de un router cuya `route` no es `prefix + clave` lanza "ruta incoherente".
  - [ ] El cuerpo sale con `io: "input"` (sin `additionalProperties: false` en un `z.object` normal) y sin `$schema`.
  - [ ] Un ejemplo de `.meta()` que no pasa su esquema lanza un error.
  - [ ] Un esquema con `z.date()` lanza un error (`unrepresentable: "throw"`).
  - [ ] `security` es `[{ sesion: [] }]` en `access: "session"`, `[]` en `"public"` y `[{}, { sesion: [] }]` en `"optional"`.
- [ ] Firma:
  ```ts
  export interface ApiModule { readonly file: string; readonly handler: HttpHandler }
  export function buildOpenApiDocument(input: { modules: readonly ApiModule[]; version: string }): OpenApiDocument
  ```
- [ ] Contenido del documento:
  - [ ] `openapi: "3.1.0"`.
  - [ ] `info: { title: "MyLifeMirror API", version, description }`. La `description` incluye en Markdown la tabla generada desde `STATUS_BY_CODE`, cómo iniciar sesión para probar (decisión 3) y un aviso: "solo en local, contra el Supabase de Docker".
  - [ ] `servers: [{ url: "/" }]`.
  - [ ] `tags` sale del segundo segmento de la ruta (`accounts`, `admin`, `agenda`, `assessments`, `categories`, `consent`, `recommendations`), con una línea de descripción cada uno. El de `admin` dice "Solo admin: 403 si el rol no basta".
  - [ ] `paths` ordenado alfabéticamente y los métodos en el orden `GET, POST, PATCH, DELETE`, para que el diff sea estable.
  - [ ] En cada operación:
    - [ ] `operationId`: `${method.toLowerCase()}_${ruta sin "/api/" con "/" y "-" pasados a "_"}`.
    - [ ] `summary`, `tags` y `security`.
    - [ ] `requestBody: { required: true, content: { "application/json": { schema: toSchema(body) } } }`.
    - [ ] `parameters` sale de `query`: cada propiedad del JSON Schema pasa a `{ name, in: "query", required, schema }`.
    - [ ] `responses`: `{ [status]: { description: "Correcto", content: { "application/json": { schema: {} } } } }` más las referencias comunes:
      - `400` y `500` siempre.
      - `401` si es `session`.
      - `403` siempre (origen, o permiso en admin).
      - `413` si hay `body`.
      - `429` si `rateLimited`.
  - [ ] `components.schemas.ErrorBody`, `components.responses` (`BadRequest`, `Unauthorized`, `Forbidden`, `PayloadTooLarge`, `TooManyRequests`, `InternalError`) y `components.securitySchemes.sesion` (`apiKey`, `in: "cookie"`, `name: SESSION_COOKIE`, importado de `#shared/infrastructure/cookies.js`).
  - [ ] La conversión de cada esquema:
    ```ts
    function toSchema(schema: z.ZodTypeAny) {
      const { $schema: _dialect, ...json } = z.toJSONSchema(schema, { io: "input", unrepresentable: "throw" });
      return json;
    }
    ```
  - [ ] Los ejemplos se leen con `z.globalRegistry.get(schema)?.examples` y se validan con `schema.safeParse`.
- [ ] Script `scripts/generate-openapi.mjs`:
  ```js
  // `npm run docs:api`: genera docs/api/openapi.json desde las descripciones de los controladores
  // de api/ (los esquemas zod que ya validan cada uno). Ver docs/plans/openapi-swagger.md.
  import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
  import { createServer, createServerModuleRunner } from "vite";

  const { version } = JSON.parse(readFileSync("package.json", "utf8"));
  const server = await createServer({
    configFile: false, appType: "custom", logLevel: "error", cacheDir: "node_modules/.vite-openapi",
    optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false, ws: false },
  });
  try {
    const runner = createServerModuleRunner(server.environments.ssr, { hmr: false });
    const files = readdirSync("api", { recursive: true }).map(String).filter((f) => f.endsWith(".ts")).sort();
    const modules = [];
    for (const file of files) modules.push({ file, handler: (await runner.import(`/api/${file}`)).default });
    const { buildOpenApiDocument } = await runner.import("/src/shared/infrastructure/http/openapi/buildOpenApiDocument.ts");
    const document = buildOpenApiDocument({ modules, version });
    mkdirSync("docs/api", { recursive: true });
    writeFileSync("docs/api/openapi.json", JSON.stringify(document, null, 2) + "\n");
    await runner.close();
    console.log(`docs/api/openapi.json: ${Object.keys(document.paths).length} rutas.`);
  } catch (error) {
    console.error(`No se pudo generar: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  } finally {
    await server.close();
  }
  ```
  Importar los handlers no crea el contenedor: `getAppContext` es perezoso (`src/shared/infrastructure/container.ts:866-871`). Por eso no hace falta `.env`.
- [ ] Ejecutar `npm run docs:api` y abrir `docs/api/openapi.json`.
- [ ] Opcional, sin dependencia nueva: `npx -y @redocly/cli lint docs/api/openapi.json`. Se usa con `npx`, como `vercel` (AGENTS.md).

**Aceptación:** `npm run docs:api` termina con código 0 y escribe unas 60 rutas en `docs/api/openapi.json`, que Git no ve.

### Fase 4. Test de cobertura y de frescura

**Objetivo:** que añadir un endpoint sin documentar rompa `npm run test`, y por tanto el pre-push.

**Archivo nuevo:** `tests/shared/infrastructure/http/openapi/apiCoverage.test.ts`.

- [ ] Cargar las funciones reales de `api/` con Vite, que ya resuelve `#shared/…js` en Vitest:
  ```ts
  const modules = Object.entries(import.meta.glob<HttpHandler>("/api/**/*.ts", { eager: true, import: "default" }))
    .map(([path, handler]) => ({ file: path.replace(/^\/api\//, ""), handler }));
  ```
- [ ] `it("cada función de api/ y cada acción de sus routers está documentada")`: `buildOpenApiDocument({ modules, version: "test" })` no lanza error. Si lanza, el mensaje nombra el archivo o la acción.
- [ ] `it("la ruta de cada controlador coincide con su archivo")`:
  - Para cada `kind: "endpoint"` fuera de un router, la ruta esperada es `"/api/" + file.replace(/\.ts$/, "").replace(/\/index$/, "")`.
  - Para cada router, es `"/api/" + carpeta + "/"`, igual que `prefix`.

  Hoy `route` solo se usa en los logs, así que una errata no se notaba.
- [ ] `it("hay 12 funciones")`: `modules.length <= 12`, con el mismo mensaje que `check:api`, para que salte antes del pre-push.
- [ ] `it("errorResponse siempre cumple ErrorBody")`: casos con `reason` y con `rules`.
- [ ] Comprobación manual del criterio: añadir en una rama de prueba un handler escrito a mano a `api/agenda/[action].ts` y ver que el test falla con su nombre. Después, deshacerlo.

**Aceptación:** `npm run test` en verde. Un handler sin plantilla lo pone en rojo con un mensaje que dice qué hacer.

### Fase 5. Página de documentación en local

**Objetivo:** Swagger UI en `http://localhost:5175/api-docs/` con `npm run dev:local`, sin una sola petición fuera de `localhost`.

**Archivos nuevos:**

- `scripts/api-docs/apiDocsPlugin.ts`: plugin de Vite.
- `scripts/api-docs/index.html` y `scripts/api-docs/init.js`.

**Archivos que cambian:** `vite.local.config.ts`, `package.json` y `package-lock.json` (con `npm install -D swagger-ui-dist`).

- [ ] Ejecutar `npm install -D swagger-ui-dist@^5.36.0` y después `npm run audit`, que también revisa las dependencias de desarrollo. Si aparece algo alto en `swagger-ui-dist`, anotarlo y valorarlo antes de seguir.
- [ ] `scripts/api-docs/index.html`, sin ningún `<script>` en línea:
  ```html
  <!doctype html>
  <html lang="es">
    <head>
      <meta charset="utf-8" />
      <title>MyLifeMirror · API (local)</title>
      <link rel="stylesheet" href="./swagger-ui.css" />
    </head>
    <body>
      <div id="swagger-ui"></div>
      <script src="./swagger-ui-bundle.js"></script>
      <script src="./init.js"></script>
    </body>
  </html>
  ```
- [ ] `scripts/api-docs/init.js`:
  ```js
  window.ui = SwaggerUIBundle({
    url: "./openapi.json",
    dom_id: "#swagger-ui",
    deepLinking: true,
    validatorUrl: null, // por defecto llama a validator.swagger.io: fuera
    displayRequestDuration: true,
    defaultModelsExpandDepth: 0,
    presets: [SwaggerUIBundle.presets.apis],
    layout: "BaseLayout", // sin la barra superior para cargar otra URL
  });
  ```
- [ ] `apiDocsPlugin.ts` (`apply: "serve"`; se importa con extensión `.ts`, como `vercelApiRoutes` en `vite.local.config.ts:4`):
  - [ ] En `configureServer`, `server.middlewares.use(...)` directamente, así va **antes** del *fallback* SPA de Vite.
  - [ ] `/api-docs` redirige (302) a `/api-docs/`.
  - [ ] Lista cerrada de archivos, sin rutas libres (nada de *path traversal*):
    - `/api-docs/` sirve `scripts/api-docs/index.html`.
    - `/api-docs/init.js` sirve `scripts/api-docs/init.js`.
    - `/api-docs/swagger-ui.css` y `/api-docs/swagger-ui-bundle.js` salen de `join(server.config.root, "node_modules/swagger-ui-dist", nombre)`.
    - `/api-docs/openapi.json` se **genera en vivo**: un *runner* nuevo (`createServerModuleRunner(server.environments.ssr, { hmr: false })`, como en `apiDevServer.ts:105`), importa `api/*.ts` y `buildOpenApiDocument` y lo cierra. Así siempre está al día sin regenerar.
    - Cualquier otra ruta de `/api-docs/*` da 404.
  - [ ] Cabeceras: `Content-Type` correcto y `Cache-Control: no-store`. Además, **`Content-Security-Policy` leída de `vercel.json`** (la entrada `source: "/(.*)"`), para que en local se cumpla la política de producción.
- [ ] `vite.local.config.ts`: `plugins: [vercelApiRoutes(...), apiDocs()]`.
- [ ] `package.json`: no hace falta un script nuevo para la página. En AGENTS.md, en "Comandos", se anota: "`npm run dev:local` sirve también la documentación de la API en `/api-docs/`".

**Aceptación:**

- `npm run dev:local`, abrir `http://localhost:5175/api-docs/`: se ven los 7 grupos y unas 107 operaciones.
- En DevTools → Network, filtro `-domain:localhost`: **cero peticiones**.
- En la consola, ningún aviso de CSP.
- `npm run build && ls dist`: no hay `api-docs`.
- `npm run check:api`: 12 funciones.

### Fase 6. Seguridad: cookie `sesion` y ejemplos

**Objetivo:** que se pueda probar con sesión en local y que nada sensible acabe en el documento.

- [ ] Comprobar en la página:
  1. Sin sesión, `GET /api/categories` da **401** `SESSION_EXPIRED`.
  2. "Try it out" en `POST /api/accounts/login` con la cuenta de prueba **local** que enseña `npm run dev:local` da 200, y DevTools → Application → Cookies muestra `sesion`.
  3. `GET /api/categories` da 200.
  4. `POST /api/accounts/logout`, y otra vez da 401.
- [ ] Comprobar que un POST desde la página no da 403 de origen. Debe ir con `Origin: http://localhost:5175`, que coincide con el `Host` (`requestChecks.ts:15-26`).
- [ ] Revisar los ejemplos: un caso en `apiCoverage.test.ts` comprueba que el documento generado no contiene `@example.com`, `demo@` ni `admin@`.
- [ ] Comprobar que `info.description` explica: "Authorize no sirve para la cookie: inicia sesión con `/api/accounts/login` o en la app, en esta misma ventana".

**Aceptación:** el recorrido 1-4 funciona y no hay ningún email ni ninguna contraseña que no sean de ejemplo.

### Fase 7. ADR-03, mapa de la documentación y CHANGELOG

**Archivos:** `docs/architecture-decisions/03_Arquitectura_Software.md`, `docs/README.md`, `CHANGELOG.md` y `AGENTS.md` (la línea de comandos).

- [ ] ADR-03: añadir **`### 3.4.1 Cómo está hecha la API`** justo después de la lista de 3.4 y antes de `### 3.5` (línea 60). Es un subapartado decimal, como pide `docs/README.md` en "Convenciones". Texto propuesto, breve:
  > Una función de Vercel por capacidad (`api/<capacidad>/[action].ts` con `createRouter`, que despacha por el último segmento; ver apartado 6.1 sobre el límite de 12). Cada acción es un controlador hecho con una plantilla: `sessionHandler` (con sesión: método, origen, sesión, tamaño, cuerpo con Zod, caso de uso y una sola tabla de errores) o `publicHandler` (sin sesión: lo mismo más el tope de intentos). El esquema Zod que valida la entrada es también la documentación: las plantillas se describen solas y `npm run docs:api` genera `docs/api/openapi.json` (OpenAPI 3.1) con `z.toJSONSchema`. Para verla y probarla, `npm run dev:local` y `/api-docs/` (solo en local, contra el Supabase de Docker). Un test falla si un endpoint queda sin documentar.

  Con un enlace a este plan.
- [ ] De paso, corregir dos datos viejos de ADR-03, que la propia regla de "mantener actualizados" pide:
  - 3.4 dice "Quedan fuera los que no exigen sesión (registro, login, sesión, contraseñas)". Desde `publicHandler` solo quedan fuera `logout` y `session`.
  - 6.1 dice "**10 de 12** usadas". Hoy son 12 de 12 (AGENTS.md).
- [ ] `docs/README.md`, en "Otros": una línea para este plan (y cómo abrir la página).
- [ ] `CHANGELOG.md`, en `## [Sin publicar]`: añadir `### Añadido (documentación de la API)` con dos líneas: el comando y la página local. La versión la decide el autor.

**Aceptación:** ADR-03 tiene el 3.4.1 con sus enlaces, y `docs/README.md` y el CHANGELOG están al día.

**Antes de la PR:** `npm run verify` (también lo lanza el pre-push) y `npm run test:e2e:api`, porque la fase 2 toca las plantillas de todos los controladores.

---

## Fuera de alcance (por ahora)

Publicar la documentación en producción y el acceso protegido. El día que se haga, habrá que revisar:

- **Ruta y reescritura.** `vercel.json:6-10` reescribe a `/index.html` todo lo que no tenga punto y no empiece por `api/`, `src/`, `@` o `node_modules/`, así que `/api-docs/` caería en la SPA. Habría que excluir `api-docs/` en la expresión o enlazar `/api-docs/index.html`.
- **Sin función nueva.** Lo estático (HTML, JS, CSS y `openapi.json`, generado en el build con `npm run docs:api`) se copiaría a `dist/api-docs/`.
- **Acceso protegido sin función nueva.** Una acción `openapi` en `api/admin/[action].ts` (`createRouter`, solo admin) que sirva el documento, con la página estática pidiéndolo. La protección por contraseña de Vercel es de pago.
- **Qué enseñar.** Quitar o filtrar el grupo `admin`. Apagar "Try it out" (`supportedSubmitMethods: []`): en producción hay datos reales y topes de intentos. Revisar que ningún `summary` ni ninguna `description` cuente algo interno.
- **CSP.** Swagger UI cumple `script-src 'self'` (sin script en línea ni `eval`, comprobado en el paquete 5.36.0). Hay que volver a comprobarlo en la versión de ese día.
- **SEO.** `noindex` en la página (ver `docs/informe-seo.md`).

---

## Riesgos y cosas por confirmar

- **Comprobado el 28 dic.: el cliente nunca manda un `id` vacío ni una query rara** (decisión 6). Si la fase 2b pasa a 400 lo que hoy es 404, la interfaz tiene que seguir funcionando. Se cubre con `npm run test:e2e:api`.
- **Por confirmar: el cuerpo en DELETE.** `admin/categories` y `retire` llevan cuerpo en DELETE. OpenAPI 3.1 lo permite. Hay que comprobar en la página que Swagger UI 5 deja escribirlo.
- **Por confirmar: el tipo de `DREAM_JOBS`** antes de cambiar el `.refine` por `z.enum` (fase 1).
- **`session.ts` responde a cualquier método** y **`logout.ts` no comprueba el origen**: un POST de otra web puede cerrar la sesión de alguien. No es un riesgo de datos, pero contradice la regla "nunca un `handler` escrito a mano". **Se arregla en D0**, antes de la fase 2: pasarlos a plantilla (o, si no encaja, con la misma comprobación de origen y de método), con su test.
- **Memoria en `dev:local`.** Si alguien pone `id` en un `.meta()`, `z.globalRegistry` acumula esquemas entre peticiones (lo ignora `zod@4.6.7`, no da error). La regla de la decisión 4 lo evita.
- **Coste del test de cobertura.** Importa las 12 funciones y lo que alcanzan (Supabase, SDK de Anthropic, sin conectar). Si tarda demasiado en `npm run test`, se puede separar a su propio archivo con `--pool forks`. Se mide al hacerlo.
- **`npm run audit`** también revisa `devDependencies`. `swagger-ui-dist` ha tenido avisos en el pasado (por dependencias como DOMPurify). Hay que revisarlo al instalarlo y con cada aviso de Dependabot.
- **Repositorio público.** El documento no revela nada que no esté ya en el código, y no se sube; los ejemplos se revisan con la fase 6.
- **Swagger UI solo en inglés.** Las descripciones son en español, porque son documentos del proyecto. La interfaz de la herramienta no se traduce, y está bien: es para el autor.

---

## Checklist final

- [ ] D0: `logout` comprueba el origen y `session` solo admite GET, con su test
- [ ] `openapi.json` se genera con un solo comando (`npm run docs:api`), sin subirlo a Git
- [ ] El test falla al añadir un endpoint sin documentar (`apiCoverage.test.ts`; comprobado a mano en la fase 4)
- [ ] La página carga sin ninguna petición externa (comprobado en la pestaña Network, con la CSP de `vercel.json` aplicada en local)
- [ ] No se añade ninguna función serverless (siguen 12 de 12: `npm run check:api`, y `dist/` sin `api-docs`)
- [ ] Ningún ejemplo contiene datos reales (test de la fase 6; ni `demo@example.com` ni `admin@example.com`)
- [ ] ADR-03 actualizado (apartado 3.4.1) y enlazado desde `docs/README.md`
