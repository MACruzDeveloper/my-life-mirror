---
name: catalogo-de-ideas
description: Revisar, añadir o corregir ideas del catálogo curado de MyLifeMirror (plantillas de recomendación en ideas.json y sus textos en es.json y en.json) con las reglas editoriales del proyecto. Úsala al tocar recommendations/domain/catalog/, al pedir una auditoría del catálogo, al preguntar si una idea cumple las reglas, al proponer ideas nuevas desde fuentes externas, o al usar las herramientas catalog_* o demo_get_scores del servidor MCP mylifemirror.
---

# Catálogo de ideas

Las ideas que ve el usuario salen de un catálogo cerrado, escrito y revisado por el autor (RD-09). La IA de la app solo reescribe esas ideas (RF-40), nunca inventa otras. Esta guía dice cómo leerlo, revisarlo y cambiarlo sin romper esa regla. El porqué está en `docs/architecture-decisions/05_Fundamentos_IA.md` (apartados 4.3 y 7.1) y en `docs/plans/ia-agentes-mcp.md`.

## Reglas que no se negocian

- **Solo el autor publica.** Puedes proponer textos, nunca dejarlos en el catálogo sin que el autor los haya aprobado uno a uno. Lo mismo con las propuestas del agente revisor y del RAG: son informes, no cambios.
- **Las reglas de contenido** (`CONTENT_RULES`, en `recommendations/infrastructure/anthropic/prompts.ts`) valen para cada texto del catálogo:
  - sin lenguaje clínico ni diagnósticos;
  - sin consejo profesional: medicación, terapia, dietas, tratamientos ni "habla con un profesional";
  - sin productos financieros ni consejo de inversión;
  - sin obligación ("tienes que", "debes", "deberías", "you should"): se invita, se propone;
  - sin juzgar a la persona ni compararla, sin valorar cómo está;
  - sin enlaces, teléfonos, marcas ni nombres de apps.
- **Los dos idiomas dicen lo mismo.** Misma acción, mismo tamaño y mismo momento en `es` y `en`; el tono también (un "you've been putting off" juzga donde "que tienes pendiente" no).
- **Las claves son estables.** `<categoría>.<n>` nunca se renombra ni se reutiliza: la guardan las ideas que los usuarios guardan o descartan (`IdeaReactions`, en la base de datos) y los choques de situaciones (RF-42). Para quitar una idea, pregúntale al autor.
- **Longitud**: entre 40 y 400 caracteres; en la práctica, una o dos frases cortas.
- **Sin commits.** Deja los cambios para que el autor los revise.

## Dónde está cada cosa

| Qué | Dónde |
|---|---|
| Claves y su categoría | `src/modules/recommendations/domain/catalog/ideas.json` (`category: null` = general) |
| Textos | `src/shared/ui/i18n/locales/es.json` y `en.json`, en `recomendaciones.plantillas.<categoría>.<n>` |
| Situaciones de RF-42 y con qué ideas chocan | `catalog/situations.json` (`clashesWith`) |
| Términos bloqueados del filtro | `catalog/safetyTerms.json` |
| Ideas con fecha y de ocio | `catalog/plannedIdeas.json`, `catalog/leisureIdeas.json`: no las toques sin que el autor lo pida |

Las categorías sensibles (pareja, espiritualidad, salud) tienen ideas como las demás, pero nunca van a la IA de la app.

## Consultar

Si el servidor MCP `mylifemirror` está conectado (lo dice `/mcp`), usa sus herramientas en vez de abrir los JSON:

- `catalog_list_categories`: claves, nombres, si es sensible o queda fuera de la IA.
- `catalog_list_ideas` (`category`, `locale`): las ideas de una categoría; `general` para las generales.
- `catalog_check_text` (`text`): el filtro determinista (longitud y términos bloqueados). No juzga el tono.
- `demo_get_scores` (`locale`): la cuenta de prueba ficticia, como la ve la IA.

Si no está conectado, lee los archivos de la tabla. Cómo conectarlo: README, "Usar el servidor MCP en local".

## Revisar

- **Una idea o unas pocas:** léelas en los dos idiomas, pásalas por `catalog_check_text` y compáralas con las reglas de arriba.
- **Una categoría entera:** `npm run agent:catalog -- --category <clave>`. Sin más, es simulado (no revisa de verdad: sirve para ver que funciona). `--real` gasta saldo de la API (unos 0,0006 USD por categoría, tope de 0,05): **pide permiso al autor antes**, cada vez. El informe queda en `test-results/agent-runs/`.
- Presenta los hallazgos en una tabla: idea, idioma, regla, el fragmento y tu valoración (acertado, discutible, falso positivo). Las propuestas del agente no siempre suenan naturales: mejóralas antes de enseñarlas.

## Añadir o cambiar una idea

1. Redacta el texto en los dos idiomas y enséñaselo al autor antes de tocar nada.
2. Con su visto bueno: una fila en `ideas.json` con la siguiente clave libre de la categoría, y el texto en `es.json` y `en.json` (escritos con `json.dumps(d, ensure_ascii=False, indent=2) + "\n"` para no reformatear el archivo).
3. Si la idea implica salir de casa, estar con gente u otra situación de `situations.json`, añádela a su `clashesWith`, o la verá quien marcó que eso le cuesta.
4. Comprueba: `npm run test -- tests/modules/recommendations` (incluye los tests de integridad del catálogo: claves, textos en los dos idiomas, situaciones) y `catalog_check_text` sobre cada texto nuevo.
5. Una línea en el `CHANGELOG.md`.

## Ideas desde fuentes externas (fase 6 del plan)

`npm run rag:fetch -- --category <clave>` descarga el texto de las fuentes de `rag/sources.json` a `rag/sources/` (fuera de Git); `npm run agent:ideas -- --category <clave>` propone ideas, cada una con una cita comprobada en su fuente (simulado; `--real` gasta, unos 0,001 USD: pide permiso). Una fuente nueva se añade al manifiesto con su licencia y su fecha de actualización, y solo si el autor la ha elegido. Las fuentes no se suben a Git, la idea se parafrasea (nunca se copia la cita en la app) y cada propuesta sigue los pasos de "Añadir o cambiar una idea". Solo fuentes de hábitos cotidianos, nunca consejo clínico, médico ni financiero.
