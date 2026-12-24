# Historia: Proponer ideas al catálogo desde fuentes externas (DEV-02)

**Nivel:** 2 — Spec Anchored ([10_Enfoque_SDD.md](../requirements-analysis/10_Enfoque_SDD.md))
**Referencias:** [05_Fundamentos_IA.md](../architecture-decisions/05_Fundamentos_IA.md) apartado 7.1 (ampliación del 23 dic.), [plan de IA](../plans/ia-agentes-mcp.md) fase 6, [DEV-01](DEV-01-agente-y-mcp-locales.md), RD-09.

Como autor de la app
Quiero que, para una categoría, se busque en guías públicas que yo elijo y Claude me proponga ideas con la cita que las respalda
Para ampliar el catálogo con ideas fundamentadas, sin leerme cada guía entera

## Decisiones

- **Herramienta local de redacción**, como DEV-01: `npm run agent:ideas -- --category <clave>`, simulado sin `--real`. Nada llega a la app: el autor redacta la idea definitiva y la añade a mano (skill `catalogo-de-ideas`).
- **Fuentes elegidas por el autor**, en `rag/sources.json` (en Git: título, enlace, licencia, fecha de actualización, categorías). Su texto se descarga con `npm run rag:fetch` a `rag/sources/`, **fuera de Git**: se cita y se parafrasea, no se redistribuye.
- **Búsqueda local** por palabras (BM25), sin embeddings ni servicios nuevos: con pocas páginas basta, y nada sale del ordenador salvo los fragmentos elegidos hacia la API de Anthropic.
- **Una llamada, no un bucle**: el contexto se recupera antes y es fijo. Salida validada con zod.
- **Verificación determinista**: se descarta toda propuesta cuya cita no esté literalmente en un fragmento de su fuente que se haya enviado, o cuyo texto no pase el filtro (`checkCuratedText`) en los dos idiomas.
- **Prueba piloto: Deporte**, con las páginas de actividad física del Ministerio de Sanidad (reutilización permitida citando la fuente y la fecha de actualización, sin desnaturalizar el contenido). Están solo en español: el texto en inglés lo escribe el modelo y lo revisa el autor.

## Criterios de aceptación

- **Dado** una propuesta cuya cita no aparece en ningún fragmento enviado de su fuente, **cuando** se verifica, **entonces** se descarta con el motivo `quote`.
- **Dado** una propuesta que no pasa el filtro en uno de los idiomas, **cuando** se verifica, **entonces** se descarta con el motivo `filter`.
- **Dado** el manifiesto de fuentes, **cuando** se ejecutan los tests, **entonces** cada fuente tiene enlace https, licencia y fecha de actualización, y sus categorías existen.
