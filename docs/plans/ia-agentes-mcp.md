# Plan: de recomendaciones con IA a agentes, tool use y MCP

> Generado el 23 dic. 2026 y revisado el mismo día con el autor. Estado: **fases 0 a 5 hechas** (23 dic.; gasto real 0,0095 USD); la 6 (RAG sobre fuentes externas) hecha, con el piloto de Deporte (gasto total del plan: 0,011 USD). No añade RF, RD ni RN. **Decisión del autor (fase 2, 23 dic.): sí** a la excepción acotada para un agente y un servidor MCP solo locales (fases 3 a 5).

Precios, modelos y APIs comprobados el 23 dic. 2026 en la documentación oficial (fuentes al final de cada apartado). Lo que no se ha podido comprobar va marcado **Por confirmar**.

## 1. Situación actual

### 1.1 Qué hay hoy

La integración con Claude es real, está en producción (v1.4.3) y es más madura de lo que dice el resumen de partida: **ya usa salida estructurada validada con Zod**.

| Pieza | Dónde | Qué hace |
|---|---|---|
| Cliente | `src/modules/recommendations/infrastructure/anthropic/AnthropicStructuredModel.ts` | SDK oficial `@anthropic-ai/sdk` 0.133.0. `messages.parse` con `output_config: { effort: "low", format: zodOutputFormat(schema) }`. Modelo `claude-haiku-5-5`, `max_tokens` 2000, timeout 7 s, `maxRetries: 0`. Un rechazo (`stop_reason === "refusal"`) o un `parsed_output` vacío lanzan un error. |
| Puerto | `.../anthropic/StructuredModel.ts` | `ask({ system, user, schema })`: los tests usan un modelo simulado, sin red ni crédito. |
| Adaptadores | `.../anthropic/AnthropicIdeaProvider.ts` | Tres usos con esquemas Zod propios: escritor (`{ text }`), revisor (`{ approved, reasons[] }`) y sugeridor de RF-45 (`{ helps[], difficulties[] }`). El mensaje de usuario es un `JSON.stringify` de campos, nunca texto mezclado con instrucciones. |
| Prompts | `.../anthropic/prompts.ts` | `WRITER_SYSTEM`, `REVIEWER_SYSTEM`, `SUGGESTER_SYSTEM` y las reglas comunes `CONTENT_RULES`. Tamaño aproximado: 2.900, 2.600 y 1.600 caracteres (unos 700-950, 650-850 y 400-550 tokens). |
| Caso de uso | `src/modules/recommendations/application/PersonalizeRecommendation.ts` | Cadena con caída segura: tope diario, escritor con 8 s, filtro determinista (`domain/ideaSafety.ts`), revisor con 8 s y, ante cualquier duda o fallo, el texto curado. Guarda la idea con el modelo usado. |
| Selección del proveedor | `src/shared/infrastructure/container.ts` (`createIdeaProvider`) | `AI_IDEAS_PROVIDER` = vacío (apagado), `fake` (local, tests y E2E) o `anthropic` (con `ANTHROPIC_API_KEY`). Variables leídas en el código: `AI_IDEAS_PROVIDER`, `ANTHROPIC_API_KEY`, `AI_DAILY_LIMIT`. El `.env` existe y no se ha abierto. |
| Tope de gasto por usuario | `domain/AiUsageLimiter.ts`, `infrastructure/SupabaseAiUsageLimiter.ts` | 40 usos al día por defecto, contados en Postgres con una función atómica (migración 0020). Una idea ya guardada no gasta. |
| Evaluación con el modelo real | `tests/eval/aiProvider.eval.test.ts` (`npm run eval:ai`) | Solo a mano. Suma tokens con `onUsage` y calcula el coste con el precio de Haiku 5.5 (0,10 / 0,50 USD por MTok). Resultados en ADR-05, apartado 4.3.4. |
| Endpoint | `api/recommendations/[action].ts` | `personalize`, `reactions` y `suggest-options` comparten una función (`createRouter`). Controladores en `src/shared/infrastructure/http/handlers/recommendations/`, con `sessionHandler` y esquemas Zod con `.max()`. |
| Skill propia | `.claude/skills/imagenes-con-ia/SKILL.md` | Ya existe una skill de Claude Code del proyecto (generación de avatares). |

Cifras medidas (ADR-05, apartado 4.3.4): de 20 peticiones reales llegan al usuario 17 (85 %); el revisor para 26 de 26 borradores malos; 5 de 5 intentos de inyección resistidos y 0 claves inventadas; 72-83 llamadas por pasada, entre 0,0099 y 0,016 USD; una idea completa (escribir y revisar) tarda 3,5 s de mediana.

### 1.2 Qué no es todavía

- **No hay tool use**: el modelo no decide qué consultar; el caso de uso le da todo el contexto.
- **No hay bucle de agente**: son pipelines de una o dos llamadas con una persona al final (ADR-05, apartado 7).
- **No hay MCP.**
- **No hay RAG**: no hay búsqueda sobre documentos (plan de seguridad, apartado 2).
- **El uso de tokens no se registra en producción**: `createAnthropicModel(apiKey)` se llama sin `onUsage` en `container.ts`; solo la evaluación lo suma. Hoy el gasto real solo se ve en la consola de Anthropic.
- **No hay usuarios reales a escala**: hay una cuenta de prueba pública (TFM-01). Los topes de coste no se han visto bajo carga.

### 1.3 Restricciones que condicionan el plan

- **AGENTS.md, Prohibiciones**: "No construir agentes autónomos ni integraciones MCP — fuera de alcance" (ADR-05, apartado 7). Las fases 3 a 5 chocan con esa regla y no se empiezan sin que el autor la cambie (fase 2). Este plan no edita ni AGENTS.md ni ADR-05.
- **RD-09 y RES-09**: la IA no escribe recomendaciones fuera del catálogo y no valora a la persona. Nada de lo propuesto enseña texto del modelo a un usuario ni toca la detección de riesgo.
- **Vercel Hobby: 12 funciones, límite alcanzado** (`npm run check:api`). Ninguna propuesta añade una función: todo lo nuevo se ejecuta en local (scripts y servidor MCP por stdio).
- **CSP** (`vercel.json`): ninguna propuesta toca el navegador, así que no hay que ampliarla.
- **Saldo de la API**: en local y en los tests, siempre el proveedor simulado. El gasto real se limita a unas pocas ejecuciones marcadas con un flag explícito.

## 2. Qué demuestra cada propuesta

| Capacidad | Propuesta que lo demuestra | Estado |
|---|---|---|
| Conectar la IA con sistemas por API | RF-40/RF-45: API de Claude en el servidor, puertos y adaptadores, caída segura | Hecho |
| Salida estructurada y validada | `messages.parse` + `zodOutputFormat`; claves revalidadas en el caso de uso | Hecho (fase 1 lo endurece) |
| Evaluar y medir un sistema con IA | `npm run eval:ai`, con cifras en ADR-05, apartado 4.3.4 | Hecho |
| Seguridad de IA (inyección, minimización) | SEC-04, `redactPersonalData`, exclusión de categorías sensibles | Hecho |
| Control de coste | Tope diario por usuario, prepago, Haiku 5.5; registro de tokens en producción | Hecho en parte; registro en fase 0 |
| Tool use / function calling | Agente revisor del catálogo con dos herramientas de solo lectura | Hecho (fase 3) |
| Agentes sobre Claude | Bucle mínimo con tope de iteraciones y de gasto, y registro de cada paso | Hecho (fase 3) |
| MCP: conectar Claude con los sistemas de la empresa | Servidor MCP local (stdio), solo lectura, catálogo y datos ficticios | Hecho (fase 4) |
| Skills | `imagenes-con-ia` (existe) + `catalogo-de-ideas` (nueva) | Hecho en parte; plan (fase 5) |
| Automatizar informes | Informe de auditoría del catálogo en JSON validado | Hecho (fase 3) |
| RGPD y AI Act desde el diseño | Apartado 3 | Hecho en parte (consentimiento, minimización); lo nuevo, en este plan |
| Formar a usuarios | Skill + instrucciones de uso del MCP en el README | Plan (fases 4 y 5) |
| Make | No encaja sin forzar (apartado 4) | Fuera de alcance |
| RAG | Sobre fuentes externas, para proponer ideas al catálogo con su cita verificada (apartado 4.4) | Plan (fase 6) |
| Usuarios en producción | No hay usuarios reales a escala | Fuera de alcance |

## 3. Privacidad y cumplimiento (RGPD, AI Act)

### 3.1 Qué se envía hoy a Anthropic

Comprobado en `domain/IdeaWriter.ts` y `infrastructure/anthropic/AnthropicIdeaProvider.ts`:

- **Escritor y revisor (RF-40)**: idioma, clave de la categoría (`deporte`), última puntuación y tendencia, etiquetas de "¿Qué te ayuda?", profesión y aficiones del perfil (de listas cerradas, si las indicó) y el texto de la idea curada. El revisor recibe además el borrador. Nunca nombre, email, ids, notas ni experiencias.
- **Sugeridor (RF-45)**: el texto libre de una experiencia, tras `redactPersonalData` (quita emails, enlaces, teléfonos y números largos; no nombres propios, y la interfaz lo avisa), más las listas de opciones.
- **Categorías excluidas**: `isExcludedFromAi` (`categories/domain/CatalogCategory.ts`) deja fuera las sensibles (`pareja`, `espiritualidad`, `salud` en `standardCategories.ts`) y las marcadas `aiExcluded` (`pareja`).
- **Consentimiento**: dos interruptores separados, apagados por defecto y con fecha (`aiIdeasEnabled`, `aiSuggestionsEnabled` en `accounts/domain/Profile.ts`), explicados en la política de privacidad (`es.json`, `iaTexto` e `iaSugerenciasTexto`).
- **Logs**: `report()` registra el motivo de la caída al texto curado y el error del proveedor, sin id de usuario (`container.ts`). Los motivos del revisor son frases cortas generadas por el modelo; riesgo bajo, pero conviene no ampliarlos.

**Valoración**: la minimización está bien resuelta. No hay que cambiar nada antes de las fases 0 y 1. La única categoría especialmente sensible en juego es la del texto libre de RF-45, que ya tiene sus salvaguardas (ADR-05, apartado 4.4).

### 3.2 Retención en el proveedor

- La documentación dice que, por defecto, el contenido (prompts y respuestas) no se conserva salvo en los *Covered Models*, que exigen 30 días. Haiku 5.5 no es uno de ellos; **Opus 5.6 y los Fable/Mythos sí**. Si algún día se cambia de modelo, revisar esto antes: sería un cambio de tratamiento, no solo de coste.
- **Por confirmar**: ADR-05, apartado 4.4, dice "sin retención en el proveedor". Contrastarlo con la política de retención comercial (privacy.claude.com), que puede conservar datos por seguridad o abuso.
- Lo que se haga desde Claude Desktop o Claude Code con el servidor MCP (fase 4) viaja a Anthropic con las condiciones de la cuenta del autor, no con las de la API. Por eso el servidor solo expone catálogo y datos ficticios.

### 3.3 Reglas para lo nuevo (fases 3 a 5)

1. **Solo contenido curado y datos ficticios.** El agente lee el catálogo (texto del autor, no datos personales). El servidor MCP lee el catálogo y `src/shared/infrastructure/demo/demoAccount.json` (cuenta ficticia), nunca Supabase, ni local ni real, y nunca carga `.env`.
2. **Ni texto libre por herramientas.** Aunque las experiencias de `demoAccount.json` sean ficticias, las herramientas no las devuelven: así la regla "el texto libre solo va al sugeridor" no tiene excepciones.
3. **Ni categorías sensibles en datos de usuario.** `demo_get_scores` filtra con `isExcludedFromAi`, igual que la app. El texto curado de esas categorías sí se puede auditar: es contenido, no un dato de nadie.
4. **Solo lectura.** Ninguna herramienta escribe. El agente propone cambios en un informe; los aplica el autor a mano.
5. **Permisos y accesos.** La clave de la API sigue solo en el servidor y en `.env`. El agente solo gasta con `--real` explícito. Se recomienda una clave aparte para desarrollo con su propio límite de gasto (apartado 6). El servidor MCP no abre puertos (stdio) y su configuración no lleva secretos.

### 3.4 AI Act

- La app no es de alto riesgo (no aparece en el anexo III) y no reconoce emociones ni valora a la persona (RES-09), lo que la aleja también de las prácticas prohibidas del artículo 5. **Por confirmar** con el texto oficial.
- Transparencia (artículo 50): RF-45 etiqueta "Sugerido por IA" (`sugeridoPorIa`) y la pantalla de privacidad explica qué se envía. **Por confirmar**: si la idea personalizada de RF-40 lleva una etiqueta visible en la tarjeta, y la fecha de aplicación del artículo 50 (prevista para el 2 ago. 2026; hubo propuestas de aplazamiento).
- Las herramientas nuevas son de uso interno del autor: no generan contenido para usuarios.

## 4. Propuestas evaluadas

| # | Propuesta | Encaja | Archivos | Coste estimado (API) | Dificultad | Requisito que demuestra |
|---|---|---|---|---|---|---|
| 0 | Registrar el uso de tokens en producción | Sí | `AnthropicStructuredModel.ts`, `StructuredModel.ts`, `AnthropicIdeaProvider.ts`, `container.ts`, test y eval | 0 $ (tests con simulado) | Baja | Control de coste, observabilidad |
| 1 | Salida estructurada | **Ya hecha**; solo endurecer | `AnthropicStructuredModel.ts`, `AnthropicIdeaProvider.ts` | 0 $ | Baja | Salida validada con esquema |
| 2 | Tool use en el flujo del usuario (RF-40) | **No** | — | — | — | — |
| 2b | Tool use en un agente revisor del catálogo | Sí, con matices (fase 2) | Ver fase 3 | ~0,002 $ por categoría; ~0,03 $ todo el catálogo | Media | Tool use, informes automáticos |
| 3 | Bucle de agente mínimo | Sí, con matices (fase 2) | `src/devtools/agentLoop.ts` | El de 2b; tope de 0,05 $ por ejecución | Media | Agentes, límites de coste |
| 4 | Servidor MCP local | Sí, con matices (fase 2) | `src/devtools/mcp/`, `scripts/mcp-server.mjs` | 0 $ de API | Media | MCP, conectar con sistemas |
| 5 | Skill propia | Sí | `.claude/skills/catalogo-de-ideas/SKILL.md` | 0 $ de API | Baja | Skills, formación de usuarios |
| 6 | Make | No | — | — | — | — |
| 7 | RAG sobre el propio catálogo o la documentación del proyecto | No | — | — | — | — |
| 7b | RAG sobre fuentes externas para proponer ideas | Sí (decisión del autor, 23 dic.) | Ver fase 6 | ~0,001 $ por categoría; tope de 0,10 $ en la fase | Media | RAG, generación con fuentes verificadas |

### 4.1 Por qué no hay tool use en el flujo del usuario

El escritor ya recibe exactamente lo que necesita, calculado de forma determinista y mínima. Dejar que el modelo pida más datos con herramientas: (1) añade idas y vueltas a un camino con 8 s de límite que ya hace dos llamadas; (2) cuesta más tokens (286 de prompt de sistema de herramientas en Haiku 5.5, más definiciones y resultados); (3) va contra la minimización del RGPD: el modelo podría pedir datos que hoy no ve. La regla: **el tool use se pone donde el modelo tiene que decidir qué consultar, no donde el contexto es fijo**.

### 4.2 Por qué el agente revisa el catálogo

El catálogo curado tiene 68 plantillas (`domain/catalog/ideas.json`, textos en `es.json` y `en.json`), más 156 ideas con fecha (`plannedIdeas.json`) y 8 de ocio (`leisureIdeas.json`). Revisar a mano cada texto en dos idiomas contra `CONTENT_RULES` es lento, y el filtro de palabras (`checkIdeaSafety`) no ve matices como "deberías" disfrazado o una traducción que cambia la acción. Un agente con dos herramientas de solo lectura (leer ideas y pasar el filtro determinista) encaja de forma natural: decide qué leer y cuándo comprobar, no toca datos personales y su salida es un informe para el autor (RD-09 intacto: nadie ve ese texto salvo el autor). La primera versión revisa solo las 68 plantillas; las ideas con fecha quedan para después.

### 4.3 Make

Un informe periódico con Make necesitaría un endpoint nuevo (no caben más funciones) o que Make leyera Supabase con la clave de servicio, que no debe salir del servidor. Los trabajos programados del proyecto ya van en GitHub Actions. No encaja sin forzar.

### 4.4 RAG

**Sobre el catálogo o sobre la documentación del proyecto, no**: el catálogo es pequeño, con claves estables, y se filtra por categoría y situación de forma exacta (`allowedTemplateKeys`). Cabe entero en contexto, y la búsqueda por clave es más barata, exacta y auditable que unos embeddings. RF-36 (preguntas sobre el propio historial, ADR-05, apartado 3) trabaja con datos personales y notas libres: fuera de alcance.

**Sobre fuentes externas, sí** (decisión del autor, 23 dic.): ahí sí hay un corpus que no está en el código ni cabe sin elegir, y el problema es real: escribir ideas nuevas para el catálogo apoyadas en algo más que la intuición. Es una herramienta de redacción para el autor, como la ayuda de IA con que se escribieron las ideas actuales (RF-40a): nada llega a la app sin que el autor lo pase a mano. Detalle en la fase 6.

## 5. Fases de implementación

Cada fase, en su rama y su PR a `develop` (AGENTS.md), con TDD, su línea en el CHANGELOG y sin commit hasta que el autor lo pida. Ninguna fase añade una función serverless ni toca la CSP.

### 5.1 Fase 0: registrar el uso de tokens (dentro del alcance actual)

**Objetivo**: que cada llamada real a la API deje una línea de log con tokens y coste estimado, sin datos del usuario, y que el precio viva en un solo sitio.

**Archivos**: `src/modules/recommendations/infrastructure/anthropic/AnthropicStructuredModel.ts`, `.../anthropic/StructuredModel.ts`, `.../anthropic/AnthropicIdeaProvider.ts`, `src/shared/infrastructure/container.ts`, `tests/modules/recommendations/infrastructure/anthropic/AnthropicStructuredModel.test.ts`, `tests/eval/aiProvider.eval.test.ts`, `CHANGELOG.md`.

- [ ] Test primero: en `AnthropicStructuredModel.test.ts`, que `onUsage` reciba también `cacheReadTokens`, `cacheWriteTokens`, `model` y `label`, y que `estimateCostUsd` dé el coste correcto para unos tokens dados.
- [ ] En `AnthropicStructuredModel.ts`, junto a `ANTHROPIC_MODEL`: `export const ANTHROPIC_PRICES = { input: 0.1, output: 0.5, cacheWrite: 0.125, cacheRead: 0.01 } as const;` (USD por MTok, Haiku 5.5 con prompts de hasta 100.000 tokens, consultado el 23 dic. 2026) y `export function estimateCostUsd(usage: TokenUsage): number`.
- [ ] Ampliar `TokenUsage` con `cacheReadTokens` y `cacheWriteTokens` (de `usage.cache_read_input_tokens` y `usage.cache_creation_input_tokens`, `0` si faltan), `model` y `label?`.
- [ ] Añadir `label?: string` a la entrada de `ask` en `StructuredModel.ts`; los adaptadores de `AnthropicIdeaProvider.ts` pasan `"writer"`, `"reviewer"` y `"suggester"`.
- [ ] En `container.ts` (`createIdeaProvider`): `createAnthropicModel(apiKey, { onUsage: (usage) => logger.info("Uso de IA", { ...usage, costUsd: estimateCostUsd(usage) }) })`. **Nunca** el id del usuario en esa línea.
- [ ] En `tests/eval/aiProvider.eval.test.ts`, quitar la constante `PRICE` duplicada y usar `estimateCostUsd`.
- [ ] Línea en el CHANGELOG (sección "Sin publicar").

Comandos: `npm run test -- tests/modules/recommendations` y, al final, `npm run verify`.

Presupuesto de tokens: **0** (todo con el cliente simulado).

Criterio de aceptación: `npm run verify` en verde; el test comprueba los campos del log y que no hay `userId`; `npm run eval:ai` (si se ejecuta en otra ocasión) usa el mismo precio que el log.

### 5.2 Fase 1: endurecer la salida estructurada (dentro del alcance actual)

**Objetivo**: que la validación no dependa de detalles internos del SDK y que el log distinga por qué falla.

**Archivos**: `AnthropicStructuredModel.ts`, `AnthropicIdeaProvider.ts`, su test.

- [ ] Test primero: con el cliente simulado devolviendo un `parsed_output` que no cumple el esquema (por ejemplo, `reasons` con 50 elementos), `ask` lanza; con `stop_reason: "max_tokens"`, lanza con un mensaje propio ("respuesta cortada por max_tokens").
- [ ] En `ask`, tras `messages.parse`, comprobar `stop_reason === "max_tokens"` y volver a validar con `schema.parse(response.parsed_output)`. La API no impone longitudes de texto en la salida estructurada (documentación, "Unenforced values"); **Por confirmar** si `parse()` del SDK aplica los `.max()` de Zod: la revalidación lo hace explícito.
- [ ] En `AnthropicIdeaProvider.ts`: `ReviewSchema` con `reasons: z.array(z.string().max(200)).max(10)`, `SuggestionSchema` con `.max(20)` en cada lista y `DraftSchema` con `text: z.string().max(600)` (el filtro ya corta en 400; esto solo evita cargar respuestas absurdas).
- [ ] No tocar `MAX_TOKENS` (2000) hasta tener datos de la fase 0: es un techo, no un coste, y el razonamiento cuenta como salida. Si el p95 de `outputTokens` en los logs queda muy por debajo, bajarlo a ~2 veces ese p95.

Comandos: `npm run test -- tests/modules/recommendations`, `npm run verify`.

Presupuesto de tokens: **0**.

Criterio de aceptación: tests en verde; ninguna respuesta fuera de esquema llega al caso de uso; el log de caída dice "max_tokens", "rechazo" o "esquema".

### 5.3 Fase 2: decisión del autor (sin código)

**Decidido por el autor el 23 dic.: sí.** Lo que se decidía: si se acota la prohibición de AGENTS.md ("No construir agentes autónomos ni integraciones MCP") y de ADR-05, apartado 7, para permitir **herramientas de desarrollo locales**. Las fases 3 a 5 siguen adelante.

- [ ] Decidir. Texto propuesto para ADR-05, como apartado 7.1 nuevo:

  > **7.1 Excepción acotada: herramientas de desarrollo locales (dic. 2026).** Se permiten un agente de auditoría del catálogo curado y un servidor MCP de solo lectura, con estas condiciones: se ejecutan solo en el ordenador del autor (script y stdio), nunca en `api/` ni en producción; solo leen el catálogo curado y la cuenta ficticia de `demoAccount.json`, nunca Supabase ni datos de usuarios; no escriben nada; el agente tiene tope de iteraciones y de gasto, registra cada paso y su informe lo revisa una persona. La decisión de fondo del apartado 7 (nada de autonomía en el producto, RES-09 y RN-04) no cambia.

- [ ] Si se acepta, cambiar la línea de AGENTS.md por: "No construir agentes autónomos ni integraciones MCP en el producto (ADR-05, apartado 7); las herramientas de desarrollo locales de ADR-05, apartado 7.1, sí, con sus condiciones."
- [ ] Decidir si se escribe una historia resumida (AGENTS.md la pide para lo grande o de IA). Propuesta de nombre: `docs/user-stories/DEV-01-agente-y-mcp-locales.md`, con 3 criterios Given/When/Then: tope de iteraciones, tope de gasto, sin datos sensibles en `demo_get_scores`.
- [ ] Decidir si se acepta la nueva dependencia de desarrollo `@modelcontextprotocol/server` (fase 4).
- [ ] Añadir este documento a `docs/README.md` si se mantiene.

Presupuesto de tokens: **0**. Criterio de aceptación: decisión escrita en ADR-05 y AGENTS.md por el autor.

### 5.4 Fase 3: tool use y bucle de agente (revisor del catálogo)

**Objetivo**: un agente local que, para una categoría, lee las ideas curadas en los dos idiomas con herramientas, comprueba frases dudosas con el filtro determinista y devuelve un informe JSON validado con Zod. Con tope de iteraciones y de gasto, y cada paso registrado.

**Archivos nuevos**:

- `src/modules/recommendations/application/CatalogQueries.ts`: consultas de solo lectura reutilizables por el agente y por el MCP: `listCategories()`, `listIdeas({ category, locale })` (con `JsonIdeaTexts.candidatesFor` y `GENERAL_TEMPLATE_KEYS` para `category: "general"`) y `checkText({ text })`. Exporta sus esquemas Zod de entrada (`ListIdeasInput`, `CheckTextInput`), con `.max()` en todo texto.
- `src/devtools/agentLoop.ts`: bucle genérico (detalle abajo). En `src/devtools/` y no en `shared/`, que no debe depender de un módulo; una regla de ESLint impide importarlo desde el producto.
- `src/devtools/catalogAudit/catalogAuditAgent.ts`: prompt de sistema, herramientas, esquema del informe y validación posterior.
- `src/devtools/catalogAudit/FakeCatalogAuditClient.ts`: cliente simulado con respuestas guionizadas (por defecto, 0 tokens).
- `scripts/catalog-audit.mjs`: entrada CLI. Carga el TypeScript con el módulo de Vite, igual que `scripts/demo-reset.mjs` (`createServer` + `createServerModuleRunner`); no hace falta `tsx`.
- Tests: `tests/modules/recommendations/application/CatalogQueries.test.ts`, `tests/devtools/agentLoop.test.ts`, `tests/devtools/catalogAudit/catalogAuditAgent.test.ts`.

**Archivos modificados**: `src/modules/recommendations/domain/ideaSafety.ts` (exportar `checkCuratedText(text)`, que reutiliza la longitud y los patrones bloqueados sin necesitar un `IdeaRequest`; es CORE, así que su test cubre el 100 %), `src/modules/recommendations/infrastructure/anthropic/prompts.ts` (exportar `CONTENT_RULES` para no copiarlo), `package.json` (script `"agent:catalog": "node scripts/catalog-audit.mjs"`), `CHANGELOG.md`.

**Diseño del bucle** (`agentLoop.ts`). Bucle manual, no el *tool runner* del SDK: el *tool runner* está en beta y la documentación recomienda el bucle manual cuando hace falta registro propio o ejecución condicional, que es justo lo que se quiere enseñar.

```ts
export interface AgentTool<I> {
  name: string;
  description: string;           // 3-4 frases: qué hace, cuándo usarla, qué devuelve
  input: z.ZodType<I>;           // se convierte con z.toJSONSchema; se revalida al ejecutar
  run(input: I): Promise<unknown>;
}
export interface AgentLimits { maxIterations: number; maxCostUsd: number; maxTokens: number }
export type AgentStatus = "done" | "max_iterations" | "budget" | "refusal" | "max_tokens" | "invalid_output";
export async function runAgentLoop<T>(options: {
  client: { messages: Pick<Anthropic["messages"], "create"> };
  model: string; system: string; userMessage: string;
  tools: AgentTool<unknown>[]; output: z.ZodType<T>; limits: AgentLimits;
  onStep: (step: AgentStep) => void;
}): Promise<{ status: AgentStatus; result?: T; steps: AgentStep[]; costUsd: number }>;
```

Pasos de cada iteración: (1) `messages.create` con `tools` (cada una con `input_schema` de `z.toJSONSchema`; **sin** `strict`, porque el modo estricto no admite las longitudes máximas, y el esquema que prepara `zodOutputFormat` convierte también los `enum` en texto: la entrada se valida con zod en el bucle), `output_config: { effort: "low", format: zodOutputFormat(output) }` (el esquema de salida solo se aplica a la respuesta final, no a las llamadas a herramientas) y caché automática (`cache_control: { type: "ephemeral" }` en el nivel superior; confirmado: el SDK 0.133 lo tipa en el nivel superior). (2) Sumar el coste con `estimateCostUsd` (fase 0) y llamar a `onStep` con iteración, `stop_reason`, herramientas llamadas, tokens (también los de caché) y coste acumulado. (3) Si `stop_reason === "tool_use"`: añadir `response.content` como mensaje `assistant`; ejecutar cada bloque `tool_use` validando su `input` con Zod; responder en un solo mensaje `user` con un `tool_result` por bloque (primero los resultados; `is_error: true` y un mensaje útil si falla). (4) Si `end_turn`: leer el bloque de texto, `JSON.parse` y `output.safeParse`; si no encaja, `invalid_output`. (5) Antes de la siguiente llamada, si `costeAcumulado + costeDeLaÚltima > maxCostUsd`, parar con `budget`. Al llegar a `maxIterations`, parar con `max_iterations`. `refusal` y `max_tokens` paran sin reintentar.

**El agente** (`catalogAuditAgent.ts`):

- Herramientas (dos, de solo lectura): `catalog_list_ideas` (`{ category, locale }` → `[{ key, text }]`) y `catalog_check_text` (`{ text }` → resultado de `checkCuratedText`).
- Prompt de sistema en inglés, como los demás: auditas ideas de una app de bienestar; lee las ideas de la categoría en `es` y en `en`; comprueba con `catalog_check_text` lo que dudes; informa solo de incumplimientos de `CONTENT_RULES` (importado de `prompts.ts`) y de traducciones que cambian la acción; no propongas actividades nuevas; devuelve el informe.
- Informe:

  ```ts
  export const AUDIT_RULES = ["obligation", "professionalAdvice", "clinical", "judgement", "translationMismatch", "length", "other"] as const;
  export const CatalogAuditReport = z.object({
    category: z.string().max(40),
    checkedKeys: z.array(z.string().max(60)).max(100),
    findings: z.array(z.object({
      key: z.string().max(60),
      locale: z.enum(LOCALES),
      rule: z.enum(AUDIT_RULES),
      excerpt: z.string().max(200),
      suggestion: z.string().max(300),
    })).max(50),
  });
  ```

- Validación posterior, como en RF-45: se descarta todo hallazgo cuya `key` no la haya devuelto `catalog_list_ideas` en esa ejecución (el modelo no puede inventar ideas).
- Límites por defecto: `maxIterations: 8`, `maxCostUsd: 0.05`, `maxTokens: 2000`, modelo `ANTHROPIC_MODEL` (Haiku 5.5).

**CLI** (`scripts/catalog-audit.mjs`): `--category <clave>` (obligatorio), `--real` (sin él, cliente simulado). Con `--real`, `process.loadEnvFile(".env")` solo para `ANTHROPIC_API_KEY`, y aviso "gasta crédito". Escribe cada paso por la consola y el informe completo en `test-results/agent-runs/<fecha>-<categoría>.json` (carpeta ya ignorada por Git).

Pasos:

- [x] Test de `checkCuratedText` (CORE) y de `CatalogQueries` (claves, idiomas, `general`, entrada inválida).
- [x] Tests de `agentLoop` con un cliente simulado: termina en 2 iteraciones (herramienta y respuesta); para en `maxIterations` si el modelo sigue pidiendo herramientas; para en `budget`; una herramienta que lanza produce `is_error: true` y el bucle sigue; una entrada que no cumple el esquema produce `is_error`; `onStep` recibe un paso por iteración.
- [x] Test del agente: descarta hallazgos con claves no leídas; el informe cumple el esquema.
- [x] Implementar y pasar los tests.
- [x] Ejecución simulada: `npm run agent:catalog -- --category deporte`.
- [x] Una ejecución real (gasta): `npm run agent:catalog -- --category deporte --real`.
- [x] Anotar iteraciones, tokens (también de caché), coste y hallazgos reales. Deporte, 23 dic.: `done` en 2 iteraciones (las dos lecturas en paralelo y el informe), 5 ideas revisadas, 0 hallazgos, **0,00058 USD**. La caché funciona: la segunda llamada leyó 1.910 tokens de caché.
- [x] Pasada real por todo el catálogo (23 dic.): 14 ejecuciones (13 categorías y `general`), todas `done` en 2 iteraciones, 68 ideas revisadas, **0,0089 USD en total** (entre 0,00054 y 0,00085 por categoría). Cada ejecución escribe ~1.910 tokens en caché en la primera llamada y los lee en la segunda; la entrada sin caché es de 2-4 tokens. 3 hallazgos, ninguno inventado (ningún descartado):

  | Idea | Regla | Qué ve el agente | Valoración |
  |---|---|---|---|
  | `vidaSocial.4` (en) | judgement | "that message you've been putting off" supone que la persona lo ha ido aplazando; el español ("que tienes pendiente") es neutro | Acertado: es una diferencia de tono entre idiomas. Su propuesta ("you have pending") no suena natural; mejor algo como "that message still waiting for a reply" |
  | `inversiones.5` (es y en) | professionalAdvice | "considera hablar con un profesional independiente" | Incumple la regla al pie de la letra. Inversiones está retirada desde el 18 oct. (forma parte de Finanzas), así que casi nadie la ve |

  Decisión del autor (23 dic.): cambiarlos. `vidaSocial.4` (en): "Calmly answer that pending message; sometimes the first step is already taken." `inversiones.5`: "Si tienes dudas, tómate un momento para anotarlas antes de decidir nada." / "If you have doubts, take a moment to write them down before deciding anything." (la propuesta del agente). Quedan fuera de esta revisión las ideas con fecha y los temas de Explorar, que también tienen algún "putting off" y una cita con el médico: para una pasada futura del agente.

Comandos: `npm run test -- tests/shared/infrastructure/ai tests/devtools tests/modules/recommendations`, `npm run verify`.

Presupuesto de tokens: desarrollo **0**. Reales: ~10.000 de entrada y ~1.500 de salida por categoría (~0,002 $); tope de 0,05 $ por ejecución en el código; **máximo 0,10 $ en toda la fase**.

Criterio de aceptación: tests en verde con cobertura de `application/` dentro de los umbrales; la ejecución real termina en `done` con ≤ 8 iteraciones; el informe pasa el esquema y todas sus claves existen; el log enseña cada paso con tokens y coste; `npm run check:api` sigue con 12 funciones.

### 5.5 Fase 4: servidor MCP local de solo lectura

**Objetivo**: exponer el catálogo y la cuenta ficticia a Claude Code y Claude Desktop por stdio, reutilizando los mismos casos de uso que `api/`. Es otra capa de entrega, como `api/` o `ui/`, y es el patrón de "conectar la IA con los sistemas de la empresa".

**Dependencia nueva** (si el autor la aceptó en la fase 2): `npm install -D @modelcontextprotocol/server@2.6.0` (versión actual el 23 dic. 2026; requiere Node ≥ 20 y `zod ^4.2.0`, compatible con el 4.6.7 del proyecto). Después, `npm run audit`.

**Archivos nuevos**:

- `src/devtools/mcp/createMcpServer.ts`: fábrica que devuelve un `McpServer` nuevo en cada llamada (lo exige `serveStdio`) y registra cuatro herramientas con `server.registerTool(nombre, { description, inputSchema: z.object(...) }, handler)`:
  - `catalog_list_categories`: claves de las categorías estándar, nombre en `es` y `en`, `sensitive` y `aiExcluded`.
  - `catalog_list_ideas` (`{ category, locale }`): ideas curadas.
  - `catalog_check_text` (`{ text }`): el filtro determinista.
  - `demo_get_scores` (`{ locale }`): de `demoAccount.json`, solo categorías no excluidas de la IA, con `current`, tendencia (de `pastScores`) y etiquetas de `helps` y `difficulties`. Sin `experiences` ni `shared`.
  - Cada respuesta: `{ content: [{ type: "text", text: JSON.stringify(datos) }] }`; si falla, `isError: true`. **Por confirmar**: si el SDK 2.x admite `annotations: { readOnlyHint: true }` en `registerTool`; si es así, ponerlo.
- `src/devtools/mcp/demoReadModel.ts`: lectura de `demoAccount.json` y filtrado con `isExcludedFromAi`.
- `scripts/mcp-server.mjs`: arranque. Cuidados (en stdio, cualquier escritura en stdout rompe el protocolo):
  1. Primera línea: `console.log = console.error;` (`logger.info` del proyecto escribe en stdout).
  2. `createServer` de Vite con `root` fijado a la carpeta del repo (`fileURLToPath(new URL("..", import.meta.url))`), porque el cliente lo lanza desde otra carpeta; `logLevel: "silent"`, `configFile: false`, `appType: "custom"`, `server: { middlewareMode: true, hmr: false, ws: false }`, `cacheDir: "node_modules/.vite-mcp"`.
  3. `const { createMcpServer } = await runner.import("/src/devtools/mcp/createMcpServer.ts");` y luego `serveStdio(createMcpServer, { onerror: (error) => console.error("MCP:", error) })`, con `import { serveStdio } from "@modelcontextprotocol/server/stdio";`.
  4. No carga `.env` ni lee `SUPABASE_*`.
- `tests/devtools/mcp/demoReadModel.test.ts`: lo que importa probar es que no salen `pareja`, `espiritualidad` ni `salud` y que no hay ningún campo de texto libre.
- `package.json`: `"mcp:server": "node scripts/mcp-server.mjs"`, solo para probarlo a mano. Los clientes deben lanzar `node` directamente: `npm run` escribe su cabecera en stdout y rompe el protocolo.
- `README.md`: apartado corto "Usar el servidor MCP en local" (formar a usuarios).

Pasos:

- [x] Tests de `demoReadModel` y de los manejadores (sin cliente MCP: son funciones).
- [x] Implementar la fábrica y el script. Las herramientas tienen la forma de las del agente (`AgentTool`, en `mcpTools.ts`), con `readOnlyHint`. El script cierra Vite cuando el cliente cierra stdin (si no, el proceso seguía vivo).
- [ ] Comprobar con el Inspector en las dos versiones del protocolo:
  - `npx @modelcontextprotocol/inspector --cli node scripts/mcp-server.mjs --protocol-era modern --method tools/list`
  - `npx @modelcontextprotocol/inspector --cli node scripts/mcp-server.mjs --protocol-era legacy --method tools/list`
- [ ] Claude Code (ámbito local, no se comparte): `claude mcp add --transport stdio mylifemirror -- "$(which node)" "$(pwd)/scripts/mcp-server.mjs"`; comprobar con `claude mcp list` y, dentro de Claude Code, `/mcp`. Si se quiere compartir más adelante: `--scope project` (crea `.mcp.json`; Claude Code pide aprobarlo).
- [ ] Claude Desktop: en `~/Library/Application Support/Claude/claude_desktop_config.json`, con rutas absolutas (con nvm, la de `which node`):

  ```json
  { "mcpServers": { "mylifemirror": { "command": "/RUTA/ABSOLUTA/A/node", "args": ["/RUTA/ABSOLUTA/AL/REPO/scripts/mcp-server.mjs"] } } }
  ```

- [ ] Prueba de uso: "¿Qué ideas de deporte en inglés tienen más de 300 caracteres?" y "Con los datos de la cuenta de prueba, ¿en qué categorías va a peor?". Deben verse las llamadas a herramientas.
- [x] `grep -rn "SUPABASE\|loadEnvFile" src/devtools scripts/mcp-server.mjs` no devuelve nada.

Presupuesto de tokens de API: **0** (Claude Code y Claude Desktop usan la suscripción del autor, no `ANTHROPIC_API_KEY`).

Criterio de aceptación: el Inspector lista 4 herramientas en las dos versiones; `/mcp` muestra el servidor conectado; las respuestas de `demo_get_scores` no llevan categorías sensibles ni texto libre; `npm run verify` y `npm run check:api` en verde, con 12 funciones.

### 5.6 Fase 5: skill `catalogo-de-ideas`

**Objetivo**: que Claude Code sepa trabajar con el catálogo y con el servidor MCP siguiendo las reglas del proyecto, sin repetirlas en cada conversación.

**Archivo nuevo**: `.claude/skills/catalogo-de-ideas/SKILL.md` (mismo estilo que `imagenes-con-ia`). Reglas del formato: `name` de hasta 64 caracteres, solo minúsculas, números y guiones, sin las palabras `anthropic` ni `claude`; `description` de hasta 1.024 caracteres que diga qué hace y cuándo usarla; el cuerpo, por debajo de ~5.000 tokens.

- [x] Frontmatter:

  ```yaml
  ---
  name: catalogo-de-ideas
  description: Revisar, añadir o corregir ideas del catálogo curado de MyLifeMirror (plantillas de recomendación en ideas.json y sus textos en es.json y en.json) con las reglas editoriales del proyecto. Úsala al tocar recommendations/domain/catalog/, al pedir una auditoría del catálogo, al preguntar si una idea cumple las reglas o al usar las herramientas catalog_* o demo_get_scores del servidor MCP mylifemirror.
  ---
  ```

- [x] Cuerpo: reglas que no se negocian (RD-09: la IA no inventa ideas, solo el autor las publica; `CONTENT_RULES` resumidas; cada idea en los dos idiomas con la misma acción; claves estables, nunca renombrar); cómo consultar (herramientas MCP si están conectadas; si no, los archivos); cómo auditar (`npm run agent:catalog -- --category <clave>`, simulado; `--real` solo si el autor lo pide, porque gasta); cómo comprobar un cambio (`npm run test -- tests/modules/recommendations`, que incluye los tests de integridad del catálogo); y qué no hacer (no tocar `plannedIdeas.json` sin que lo pida el autor, no commits).
- [ ] Probarlo en Claude Code: "revisa las ideas de deporte en inglés" debe cargar la skill y usar las herramientas.

Presupuesto de tokens de API: **0**. Criterio de aceptación: la skill se activa con esa petición y su respuesta respeta las reglas.

### 5.7 Fase 6: RAG sobre fuentes externas para proponer ideas al catálogo

**Objetivo**: para una categoría, buscar en un puñado de guías públicas elegidas por el autor los fragmentos relevantes y que Claude proponga ideas nuevas, cada una con la cita exacta que la respalda. El código comprueba que la cita existe en la fuente; el filtro determinista y el agente revisor (fase 3) pasan sobre cada propuesta; el autor decide. Sin dependencias nuevas.

**Condiciones** (ADR-05, apartado 7.1):

- **Fuentes**: guías públicas sobre hábitos y bienestar cotidiano, no consejo clínico, médico ni financiero (las reglas de `CONTENT_RULES` valen también para lo que se propone). El autor las elige y anota su licencia.
- **Derechos de autor**: los textos de las fuentes **no se suben a Git** (carpeta ignorada); en Git solo un manifiesto con título, enlace, licencia y fecha de descarga. Las ideas se parafrasean con palabras propias; la cita es para que el autor compruebe, no para copiarla en la app.
- **Nada llega a la app solo**: el informe es una propuesta; el autor redacta la idea definitiva, añade la clave a `ideas.json` y los textos a `es.json` y `en.json`, como hasta ahora. Los tests de integridad del catálogo siguen valiendo.
- **Sin datos de usuarios**: la entrada es la clave de una categoría y los fragmentos de las fuentes.

**Diseño**:

1. **Corpus** (`rag/sources/`, fuera de Git; manifiesto en `rag/sources.json`, en Git, validado con zod: `id`, `title`, `publisher`, `url` https, `locale`, `license`, `lastUpdated`, `categories` y las marcas `startAfter`/`endBefore` que recortan menú y pie). `npm run rag:fetch` descarga solo las URL del manifiesto y las pasa a texto (`htmlToText`, sin dependencias).
2. **Troceado e índice** (`src/devtools/rag/`): fragmentos por párrafo (~150-300 palabras) con su `sourceId`; búsqueda léxica local (BM25 escrita a mano, sin tildes ni mayúsculas con `normalize`), con la consulta construida a partir del nombre y la descripción de la categoría y sus ideas actuales. Con pocos documentos no compensan los embeddings: Anthropic no ofrece un modelo de embeddings, y uno externo sería otra cuenta, otro gasto y otro sitio al que se envían datos. Si el corpus crece (cientos de documentos) o la búsqueda léxica se queda corta, se evalúa entonces.
3. **Propuesta** (`src/devtools/rag/proposeIdeas.ts`): una llamada a `messages.parse` (no hace falta bucle: el contexto se recupera antes y es fijo) con los 5-8 mejores fragmentos como datos, las ideas actuales de la categoría (para no repetirlas) y `CONTENT_RULES`. Salida con zod: hasta 5 propuestas `{ textEs, textEn, sourceId, quote, why }`, con `.max()` en todo.
4. **Verificación determinista** (como los hallazgos de la fase 3): se descarta toda propuesta cuya `quote` no aparezca literalmente (normalizada) en un fragmento de ese `sourceId` recuperado en esa ejecución, o cuyo texto no pase `checkCuratedText` en los dos idiomas. Después, opcional, el agente revisor de la fase 3 sobre lo que queda.
5. **CLI**: `npm run agent:ideas -- --category <clave> [--real]`, simulado por defecto (cliente falso con respuestas guionizadas), aviso de gasto con `--real`, informe en `test-results/agent-runs/` con fuentes, fragmentos usados, propuestas aceptadas y descartadas (y por qué), tokens y coste.

**Por confirmar**: la función de citas de la API (`citations` en bloques `document`) daría las citas sin pedirlas en el JSON, pero según la documentación no se combina con la salida estructurada. Se empieza con la cita dentro del JSON y la verificación propia, que además se puede probar sin red.

Pasos:

- [x] Piloto: Deporte, con 6 páginas de actividad física del Ministerio de Sanidad (unas 2.000 palabras). Su «versión en inglés» solo traduce el menú: el contenido sigue en español, así que el inglés lo escribe el modelo. El autor busca fuentes que no sean del Gobierno.
- [x] Fuentes propuestas por el autor y descartadas por ahora (23 dic.), por licencia o por contenido:
  - **Consejo COLEF**: "uso personal", reproducción solo con permiso por escrito; además, no tiene una guía de recomendaciones para la población general (es institucional: noticias, formación).
  - **Comité Paralímpico Español, Guía del Deporte para Todos**: es un buscador de actividades para personas con discapacidad, no una guía de hábitos, y su aviso legal solo permite el uso personal (incluso los enlaces piden autorización por escrito). Útil como referencia para la revisión de accesibilidad, no para el RAG.
  - **ACSM, Physical Activity Guidelines**: bloquea los accesos automáticos (HTTP 403), así que no se pudo leer ni el contenido ni sus términos de uso.
  - Alternativas por comprobar, en inglés: las *Physical Activity Guidelines for Americans* (Departamento de Salud de EE. UU.; las obras del Gobierno federal suelen ser de dominio público) y las directrices de la OMS de 2020 sobre actividad física (licencia por confirmar).
- [x] Tests: troceado e índice (encuentra el fragmento esperado; sin tildes ni mayúsculas), verificación (descarta una cita inventada, una cita de otra fuente y un texto que no pasa el filtro), esquema del manifiesto.
- [x] Implementar índice, propuesta, verificación, cliente simulado y CLI (`npm run agent:ideas`). Historia: [DEV-02](../user-stories/DEV-02-ideas-desde-fuentes.md).
- [x] Ejecución simulada de la categoría piloto: 13 fragmentos, 8 enviados; la cita inventada del modelo simulado se descarta.
- [x] Una ejecución real (23 dic.). El primer intento falló: la respuesta se cortó en `max_tokens` (2000; el razonamiento cuenta como salida) y el SDK no pudo leer el JSON. `AnthropicStructuredModel` acepta ahora `maxTokens` (4000 para el RAG; la app sigue con 2000). El segundo: 5.928 tokens de entrada y 2.046 de salida, **0,0016 USD**; 4 propuestas, las 4 con su cita verificada y el filtro superado:

  | Propuesta (es) | Fuente y cita |
  |---|---|
  | Esta semana, sube por las escaleras en lugar de usar el ascensor un par de veces al día. | `sanidad-af-adultos`: "Usar las escaleras en lugar del ascensor o escaleras mecánicas." |
  | Cada una o dos horas que pases sentado, levántate y haz unos estiramientos suaves durante un minuto. | `sanidad-af-tu-plan`: "Haz descansos activos cada 1 o 2 horas (estiramientos, breve paseo, etc.)" |
  | Un día esta semana, baja del autobús o del metro una parada antes y completa el trayecto andando. | `sanidad-af-barreras`: "bájate una parada antes del metro o del autobús" |
  | Invita a un amigo o a alguien cercano a caminar contigo; hacerlo acompañado puede ser más ameno. | `sanidad-af-barreras`: "Haz alguna actividad en grupo o busca acompañante" |

  Decisión del autor (23 dic.): las cuatro entran al catálogo como `deporte.6` a `deporte.9`, sin género ("si pasas mucho rato sin moverte", "alguien cercano") y en inglés británico ("lift"), con sus situaciones de RF-42 (`salirDeCasa`, `darElPrimerPaso`, `cambiosDeRutina`). No hay límite de ideas por categoría: la app muestra "Idea 1 de N" y la IA recibe todas; los tests piden al menos cinco.
- [x] Segunda ronda (23 dic.), con 8 fuentes más: las historias de *Move Your Way* (Departamento de Salud de EE. UU., dominio público citando a ODPHP), en inglés y en español, recortadas a su parte de actividad física. 32 fragmentos de 14 fuentes; 6.238 tokens de entrada y 2.088 de salida, **0,0017 USD**; 5 propuestas, las 5 verificadas (sentadillas mientras te lavas los dientes; aparcar más lejos en el supermercado; caminar en el sitio durante la tele; estirar un minuto después de moverte; un vídeo corto de ejercicios). El autor las acepta (23 dic.): `deporte.10` a `deporte.14`, con pequeños retoques de estilo y `deporte.11` (aparcar más lejos) en la situación `cambiosDeRutina`.
  - Lección: una marca de recorte que no está en la página hacía que entrara el texto entero sin avisar (pasaba con varias de Sanidad, donde "Descargar PDF" queda dentro del menú). `htmlToText` falla ahora si falta una marca, y Sanidad usa el título de cada página.
  - No entran: la ficha de la OMS (casi todo son datos de salud pública y políticas, y su web solo permite estudio privado; las directrices de 2020 son CC BY-NC-SA, pero en PDF), *Ubunlog* (recomendar apps choca con la regla de "sin marcas ni apps"; su pie dice CC BY-NC-SA y su aviso legal prohíbe reproducir) y *Wanceulen Open Access* (libros académicos para profesionales; no se encontró su licencia).
- [ ] El autor revisa las propuestas; si alguna entra en el catálogo, va en su propio cambio, con sus textos y su línea en el CHANGELOG.
- [x] La skill de la fase 5 explica también este flujo.

Presupuesto de tokens: desarrollo **0**. Reales: ~5.000 de entrada y ~1.500 de salida por categoría (~0,001 $); tope de 0,05 $ por ejecución; **máximo 0,10 $ en toda la fase**.

Criterio de aceptación: tests en verde; en la ejecución real, toda propuesta aceptada lleva una cita que existe en su fuente y pasa el filtro en los dos idiomas; ningún texto de las fuentes en Git; `npm run check:api` sigue con 12 funciones.

## 6. Control de coste

**Precios vigentes** (platform.claude.com/docs/en/about-claude/pricing, consultado el 23 dic. 2026), en USD por millón de tokens:

| Modelo | Entrada | Escritura en caché (5 min) | Lectura de caché | Salida |
|---|---|---|---|---|
| Claude Haiku 5.5 (prompts ≤ 100.000 tokens) | 0,10 | 0,125 | 0,01 | 0,50 |
| Claude Sonnet 5.6 | 2 | 2,50 | 0,10 | 10 |
| Claude Opus 5.6 | 4 | 5 | 0,20 | 20 |

Más: Batch API al 50 %; con herramientas, 286 tokens de sistema en Haiku 5.5 (`tool_choice` `auto`), además de las definiciones y los resultados; caché mínima de 512 tokens en Haiku 5.5.

**Coste por llamada hoy**: 0,0109 USD / 74 llamadas ≈ **0,00015 USD**, y 0,016 / 83 ≈ **0,0002 USD** (evaluaciones del 11 y el 13 oct.). Una idea completa (escritor y revisor) ≈ 0,0003-0,0004 USD. Peor caso por usuario y día con el tope de 40 usos ≈ 0,016 USD. Con 5 USD de saldo caben unas 12.000 ideas completas.

**Coste de cada propuesta**: fases 0, 1, 4 y 5, 0 USD; fase 3, ~0,002 USD por categoría y como mucho 0,10 USD en toda la fase (gastado: 0,00058 USD); fase 6, ~0,001 USD por categoría y como mucho 0,10 USD. **Presupuesto total del plan: ≤ 0,25 USD (5 % del saldo).**

Medidas:

1. **Modelo**: seguir con Haiku 5.5. Sonnet 5.6 cuesta 20 veces más y Opus 5.6 40 veces más (y además es un *Covered Model*, con 30 días de retención). Ninguna tarea de este plan lo necesita.
2. **`max_tokens`**: es un techo, no un gasto. Mantener 2000 hasta medir el p95 de salida con la fase 0.
3. **Prompt caching**: los prompts de sistema del escritor y el revisor superan los 512 tokens, pero en producción las llamadas están separadas en el tiempo (la caché dura 5 minutos) y escribir cuesta 1,25 veces la entrada: ahorro esperado casi nulo, así que no se activa ahí. En el bucle del agente sí: cada iteración reenvía herramientas, sistema e historial. Cambiar `output_config.format`, `tools` o `tool_choice` entre iteraciones invalida la caché, así que se mantienen fijos.
4. **Tope por usuario**: ya existe (`AI_DAILY_LIMIT`).
5. **Tope por ejecución del agente**: `maxIterations` 8 y `maxCostUsd` 0,05, en el código.
6. **Clave aparte para desarrollo**: crear en la consola una clave (o un workspace) solo para `eval:ai` y el agente, con un límite de gasto bajo (por ejemplo, 1 USD), para que un error en local no se coma el saldo de producción. **Por confirmar**: el nombre exacto del ajuste de límite por workspace en la consola actual.
7. **Batch API** para `eval:ai` (no es urgente): la mitad de coste. Opcional; con 1-2 céntimos por pasada, no compensa la complejidad.

**Cómo comprobar el gasto**:

- Consola (platform.claude.com): páginas de uso y coste, por clave y por modelo; y en *Billing*, el saldo prepago. **Por confirmar** los nombres exactos de los menús.
- Producción (tras la fase 0): en los logs de Vercel, filtrar por el mensaje `Uso de IA`; cada línea lleva `inputTokens`, `outputTokens`, `cacheReadTokens`, `cacheWriteTokens`, `label` y `costUsd`.
- Agente: la consola muestra el coste acumulado por paso y `test-results/agent-runs/*.json` guarda la ejecución completa.
- Evaluación: `test-results/ai-eval-report.md` (llamadas, tokens y coste).

## 7. Riesgos y cosas por confirmar

- **Decisión del autor (fase 2)**: tomada el 23 dic. (sí) y escrita en ADR-05, apartado 7.1, y en AGENTS.md. Ampliada el mismo día a la fase 6.
- **Dependencia nueva** `@modelcontextprotocol/server` 2.6.0: instalada con versión fija; `npm run audit` sin alertas nuevas; la vigila Dependabot.
- **Comprobado**: el SDK 0.133 tipa `cache_control` en el nivel superior, y la caché funciona en el bucle (ejecución real de la fase 3).
- **Decidido**: las herramientas del agente no usan `strict: true` (el modo estricto no admite `.max()`); la entrada se valida con zod en el bucle (fase 3).
- **Comprobado el 23 dic.** (sin gastar): `zodOutputFormat` pasa a la descripción lo que la API no admite (`maxLength`, `maxItems`), así que el esquema sigue siendo válido y los `.max()` no se imponen en la API; la fase 1 los impone revalidando con `schema.safeParse`.
- **Por confirmar**: la documentación de salida estructurada remite a una página propia para "Claude 5.5 y anteriores" (Haiku 5.5 entra ahí). Hoy funciona (evaluación), pero leerla si aparece un comportamiento raro.
- **Por confirmar**: retención real en el proveedor frente a lo que dice ADR-05, apartado 4.4 (apartado 3.2).
- **Por confirmar**: fecha de aplicación del artículo 50 del AI Act y si RF-40 lleva una etiqueta visible de IA.
- **Por confirmar**: los nombres de los menús de uso, coste y límites por workspace en la consola.
- **Comprobado**: `registerTool` acepta `annotations` (`readOnlyHint`, `openWorldHint`) en el SDK 2.6.
- **Riesgo técnico**: ruido en stdout del servidor MCP (Vite, `logger.info`, `npm run`). Mitigado en la fase 4 y comprobado enviando el protocolo a mano por stdin.
- **Riesgo técnico**: Claude Desktop no encuentra `node` si está instalado con nvm. Usar la ruta absoluta.
- **Riesgo de alcance**: que `src/devtools/` acabe importado desde el producto. Mitigado con una regla `no-restricted-imports` en `eslint.config.js` (`api/`, `ui/`, capas de los módulos y `shared/`).
- **Riesgo de la fase 6**: derechos de autor de las fuentes (mitigado: fuera de Git, solo paráfrasis) y propuestas que parecen consejo profesional (mitigado: fuentes de hábitos, `CONTENT_RULES`, filtro y revisión del autor).
- **Riesgo de coste**: un bucle que no para. Mitigado con `maxIterations`, `maxCostUsd`, cliente simulado por defecto y `--real` explícito.

## 8. Checklist final

- [x] Ninguna propuesta envía más datos personales de los necesarios
- [x] La salida del modelo se valida con un esquema
- [x] Hay un límite de iteraciones y de gasto en cualquier bucle de agente
- [x] El uso de tokens queda registrado
- [x] El servidor MCP solo expone lectura y datos ficticios
- [x] Todo se puede demostrar en local
- [ ] Fase 6: ninguna propuesta sin cita verificada, y ningún texto de las fuentes en Git

Fuentes consultadas el 23 dic. 2026: precios (platform.claude.com/docs/en/about-claude/pricing), modelos (platform.claude.com/docs/en/about-claude/models/overview), salida estructurada (platform.claude.com/docs/en/build-with-claude/structured-outputs), herramientas (platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools, .../handle-tool-calls y .../tool-runner), prompt caching (platform.claude.com/docs/en/build-with-claude/prompt-caching), retención (platform.claude.com/docs/en/manage-claude/api-and-data-retention), Agent Skills (platform.claude.com/docs/en/agents-and-tools/agent-skills/overview), MCP (modelcontextprotocol.io/docs/develop/build-server y modelcontextprotocol.io/specification/latest/basic/transports), MCP en Claude Code (code.claude.com/docs/en/mcp), y `npm view @modelcontextprotocol/server`.
