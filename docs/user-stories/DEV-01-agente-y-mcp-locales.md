# Historia: Agente revisor del catálogo y servidor MCP locales (DEV-01)

**Nivel:** 2 — Spec Anchored ([10_Enfoque_SDD.md](../requirements-analysis/10_Enfoque_SDD.md))
**Referencias:** [05_Fundamentos_IA.md](../architecture-decisions/05_Fundamentos_IA.md) apartado 7.1 (la excepción para herramientas locales), [plan de IA](../plans/ia-agentes-mcp.md) fases 3 a 5, RD-09 (catálogo curado), RES-09.

Como autor de la app
Quiero que un agente revise las ideas curadas de una categoría en los dos idiomas y me devuelva un informe
Para encontrar frases que incumplen las reglas de contenido o traducciones que cambian la acción, sin leerlas una a una

## Decisiones

- **Herramienta de desarrollo, no del producto.** Corre en el ordenador del autor (`npm run agent:catalog`), nunca en `api/` ni en la interfaz. Vive en `src/devtools/`, y una regla de ESLint impide importarlo desde `api/` y desde `ui/`.
- **Solo lee contenido curado.** Las herramientas del agente leen las ideas del catálogo y pasan el filtro determinista (`checkCuratedText`). Ningún dato de usuarios, ni base de datos, ni red aparte de la API de Anthropic.
- **No escribe nada.** El informe es una propuesta para el autor, que decide qué cambiar a mano. El agente no propone actividades nuevas (RD-09).
- **Bucle manual** con herramientas (`agentLoop.ts`): cada paso se registra con tokens y coste; topes de 8 iteraciones y 0,05 USD por ejecución; informe validado con zod. Un hallazgo sobre una idea que el agente no ha leído se descarta.
- **Simulado por defecto.** Sin `--real`, un cliente simulado sin gasto; con `--real`, avisa de que gasta saldo.
- **Consultas compartidas** (`CatalogQueries`, en la capa de aplicación de recomendaciones): las usa el agente y las usará el servidor MCP local (fase 4).

## Criterios de aceptación

- **Dado** un modelo que sigue pidiendo herramientas, **cuando** se llega a 8 iteraciones, **entonces** el agente para con el estado `max_iterations` y no hace más llamadas.
- **Dado** un gasto acumulado que superaría 0,05 USD con la siguiente llamada, **cuando** el bucle va a llamar otra vez, **entonces** para con el estado `budget`.
- **Dado** un informe con un hallazgo sobre una clave que el agente no ha leído, **cuando** se valida, **entonces** ese hallazgo se descarta y el resto se conserva.
