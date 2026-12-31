# Documentación de MyLifeMirror

> **Este no es el README principal del proyecto.** Es el índice de la carpeta `docs/`. Para saber qué es la app, cómo probarla y qué se entrega, empieza por el [README del proyecto](../README.md).

Mapa de todo lo que hay en `docs/`, una línea por documento, y por dónde empezar. El [README del proyecto](../README.md) explica cómo probar la app; [AGENTS.md](../AGENTS.md), las convenciones del código.

## Si tienes 20 minutos

1. [Requisitos](requirements-analysis/02_Requisitos_Fase1.md): qué hace la app y por qué (RN, RF, RNF, restricciones).
2. [Arquitectura (ADR-03)](architecture-decisions/03_Arquitectura_Software.md): monolito modular con Clean Architecture, y sus límites conocidos (apartado 6.1).
3. Una historia de usuario, p. ej. [RF-15, radar](user-stories/RF-15-radar-equilibrio.md): cómo se especifica cada funcionalidad antes de programarla.
4. [Resultados del test de usabilidad](validation/02_Resultados_Test_Usabilidad.md): qué dijo una usuaria real y qué cambió.
5. [Métricas DORA y Flow](project-management/02_Metricas_DORA_y_Flujo.md), apartado 7: cómo se ha trabajado, con datos, incluido lo que salió mal.

## Mapa

### Requisitos y análisis (`requirements-analysis/`)

| Documento | Qué contiene |
|---|---|
| [01 Justificación del ciclo de vida](requirements-analysis/01_Justificacion_Ciclo_Vida.md) | Por qué un espiral ligero y qué entra en cada ciclo (MVP, Ciclo 2, Ciclo 3). |
| [02 Requisitos](requirements-analysis/02_Requisitos_Fase1.md) | Requisitos de negocio, funcionales, no funcionales, restricciones y de datos, con prioridad MoSCoW. |
| [03 Matriz de trazabilidad](requirements-analysis/03_Matriz_Trazabilidad_Fase1.md) | Cada requisito de negocio con los funcionales que lo cubren. |
| [04 Plan de verificación y validación](requirements-analysis/04_Plan_Verificacion_Validacion.md) | Qué se prueba y cómo: tests, E2E con base de datos local (cómo verlos, apartado 1.2.1), cobertura por niveles (1.3), rendimiento con Lighthouse (1.4), puertas de calidad (1.5), usabilidad y demos. |
| [05-09 Diagramas](requirements-analysis/05_Diagrama_Clases.md) | Clases, secuencias (entrevista, consentimiento), casos de uso ([también en draw.io](requirements-analysis/07_Diagrama_Casos_Uso.drawio)) y estados de una recomendación. **Análisis inicial de septiembre**, no el diseño actual: cada uno lo avisa y da la equivalencia de nombres. |
| [10 Enfoque SDD](requirements-analysis/10_Enfoque_SDD.md) | Cómo se escriben las especificaciones (Nivel 2, Spec Anchored) y por qué no otro nivel. |

### Decisiones de arquitectura (`architecture-decisions/`)

| ADR | Decisión |
|---|---|
| [01 Stack](architecture-decisions/01_Stack_Tecnologico.md) | TypeScript, React y Node (Python solo para generar avatares, fuera de producción). |
| [02 Principios de diseño](architecture-decisions/02_Principios_Diseño.md) | SOLID, DRY, KISS, YAGNI y cuándo (no) aplicar un patrón. |
| [03 Arquitectura](architecture-decisions/03_Arquitectura_Software.md) | Monolito modular, Clean Architecture por módulo, funciones serverless y límites del plan gratuito. |
| [04 Almacenamiento](architecture-decisions/04_Almacenamiento_Datos.md) | Supabase (Postgres), migraciones SQL, y por qué nada "en memoria" entre funciones. |
| [05 Fundamentos de IA](architecture-decisions/05_Fundamentos_IA.md) | Dónde se usa IA y dónde no; RF-40 (ideas con IA ancladas al catálogo, con verificación). |
| [06 Autenticación](architecture-decisions/06_Autenticacion.md) | Supabase Auth, sesión en cookie, roles, política de contraseñas y límite de intentos. |
| [07 Interfaz](architecture-decisions/07_UI.md) | Material UI, móvil primero, caché de datos del servidor (7.1) y carga sin saltos (8). |
| [08 Observabilidad](architecture-decisions/08_Observabilidad.md) | Logs estructurados en JSON, sin servicios de pago, y por qué no Sentry ni medición con usuarios reales (apartado 4). |
| [09 Internacionalización](architecture-decisions/09_Internacionalizacion.md) | Español e inglés; traducciones de categorías por id. |

### Historias de usuario (`user-stories/`)

Una por funcionalidad, con criterios Given/When/Then, antes de programarla: `RF-xx` (requisitos funcionales), `ADM-xx` (administración), `UX-xx` (mejoras salidas de la validación) y `SEC-xx` (seguridad, salidas del [plan de seguridad](security/01_Plan_Seguridad.md)). `DEV-xx`: herramientas de desarrollo locales, fuera del producto ([DEV-01, agente revisor del catálogo y MCP](user-stories/DEV-01-agente-y-mcp-locales.md); [DEV-02, ideas desde fuentes externas](user-stories/DEV-02-ideas-desde-fuentes.md)). [Ver carpeta](user-stories/). Las páginas completas de las categorías (Fase 2) comparten una sola: [RF-49, páginas completas](user-stories/RF-49-paginas-completas.md), con un apartado por categoría. La página de una categoría creada desde el panel: [ADM-06](user-stories/ADM-06-pagina-de-una-categoria-nueva.md). El gasto de IA y el saldo estimado: [ADM-07](user-stories/ADM-07-gasto-de-ia.md). Lo que se ve sin cuenta (categorías y «Cómo funciona»): [UX-15](user-stories/UX-15-paginas-publicas.md). El diario de decisiones: [RF-51](user-stories/RF-51-diario-de-decisiones.md). El cifrado de los datos íntimos: [SEC-06](user-stories/SEC-06-cifrado-de-datos-intimos.md). Lo que se borra con el tiempo: [SEC-07](user-stories/SEC-07-caducidad-de-los-datos.md).

### Gestión del proyecto (`project-management/`)

| Documento | Qué contiene |
|---|---|
| [00 Metodología](project-management/00_Metodologia_Lean.md) | Lean + Kanban con plazo fijo (entrega hacia el 20 oct., como máximo el 26) y por qué no sprints. |
| [01 Tablero](project-management/01_Backlog_MVP.md) | **Lo que está en curso, lo siguiente y lo pendiente.** Es el único sitio con "próximos pasos". |
| [02 Métricas DORA y Flow](project-management/02_Metricas_DORA_y_Flujo.md) | Plan y resultados: fallos, tiempos y ajustes de la primera revisión (apartado 7), y cómo la puerta de calidad paró la v1.4.0 antes de producción (7.8). |

### Validación con usuarios (`validation/`)

| Documento | Qué contiene |
|---|---|
| [01 Guion completo del test](validation/01_Guion_Test_Usabilidad.md) | Sesión larga (8 tareas + SUS): la base metodológica del guion corto. *Opcional.* |
| [02 Resultados](validation/02_Resultados_Test_Usabilidad.md) | Las sesiones del 27 sept. y del 12 oct.: tareas, respuestas, problemas y qué se hizo con ellos. |
| [03 Guion corto (EN)](validation/03_Short_Test_Script_EN.md) | El guion usado de verdad: 20 minutos, en inglés. |
| [04 Guion de la demo](validation/04_Guion_Demo_Cierre.md) | Cómo se entrega (presentación, vídeo y demo), el recorrido por la app y las preguntas probables. |

### Seguridad (`security/`)

| Documento | Qué contiene |
|---|---|
| [01 Plan de seguridad](security/01_Plan_Seguridad.md) | Revisión del 11 oct. contra OWASP Top 10:2025, OWASP para LLM y MITRE ATT&CK: lo que ya protegía la app, los hallazgos, el plan por pasos y lo aplicado. |

### Otros

- [Historial de prompts](Historial_Prompts.md): las peticiones que fijaron una decisión durante el TFM. Cerrado el 30 nov. 2026.
- [Diseño de la interfaz](design.md): reglas visuales de las páginas (color, botones de opciones, tarjetas, bloques e imágenes).
- [Revisión de diseño](design-review.md): auditoría visual en móvil, tablet y escritorio (24 dic. 2026), propuesta de sistema de diseño completo y mejoras con su coste.
- [Plan de la documentación de la API](plans/openapi-swagger.md): OpenAPI 3.1 generado desde los esquemas zod de los controladores (`npm run docs:api`) y Swagger UI en local (`npm run dev:local`, `/api-docs/`); decisiones y fases (22 dic. 2026). Resumen en ADR-03, apartado 3.4.1.
- [Plan de la IA: coste, agente, MCP y skill](plans/ia-agentes-mcp.md): registrar el gasto de la API, endurecer la salida estructurada, y un agente y un servidor MCP solo locales (ADR-05, apartado 7.1); 23 dic. 2026.
- [Informe de accesibilidad](informe-accesibilidad.md): auditoría del 26 dic. 2026 (axe, Lighthouse, teclado y contraste sobre imagen), lo corregido, lo que queda por decidir en la portada y la prueba con VoiceOver pendiente.
- [Informe SEO](informe-seo.md): estado del SEO (20 dic. 2026), tareas propuestas, decisiones por tomar y cómo sacar a público la parte general de las páginas de categoría.
- [Animaciones](animations.md): análisis del movimiento en la interfaz (21 dic. 2026), arreglos y mejoras propuestos por PR, y qué se descarta.
- [Animaciones v2: la portada](animations-v2.md): revisión con el diseño primero (24 dic. 2026). La portada en su propio archivo (LCP de 4,0 a 2,0 s), un espejo en WebGL2 sin dependencias, por qué Three.js sigue fuera y el plan por PR.
- [Plan: rendimiento y portada con Three.js](plans/portada-threejs.md): la excepción de Three.js en la portada (24 dic. 2026), el concepto «Cruzar el espejo», su presupuesto y las fases, empezando por separar las rutas y el inglés bajo demanda.
- [CHANGELOG](../CHANGELOG.md): qué cambió en cada versión.
- [Presentación del TFM](https://claude.ai/artifact/HiVp8AhXmQk9i75Dt2Z15B): 19 diapositivas con notas del orador, con dos diagramas del análisis de septiembre.
- [Vídeo del TFM](https://youtu.be/jByPmsKAlOI): la explicación del proyecto, con la app en directo.

## Cómo crece esta documentación

Para que siga siendo legible:

1. **Una historia de usuario por funcionalidad**, corta. Es el documento principal de cada cambio.
2. **Un ADR nuevo solo si hay una decisión nueva de arquitectura.** Si cambia una existente, se actualiza su ADR en su sitio.
3. **Lo pendiente solo en el tablero.** Ningún documento termina con "próximos pasos".
4. **Si un documento no merece una línea en este mapa, no se crea.** Y todo documento nuevo se añade aquí.

## Convenciones

- Los documentos se editan en su sitio, **sin historial de cambios** (retirados el 19 oct. 2026 para aligerar la lectura): lo que cambió está en Git (`git log -p <archivo>`; los historiales completos, en la etiqueta `v1.4.1`). Las lecciones y los resultados que importan van en el cuerpo.
- Los apartados nuevos entre dos existentes son subapartados (2.1, 2.2…). Las referencias se escriben "ADR-03, apartado 6.1".
- Todos los documentos están en español (salvo el guion corto del test, en inglés a propósito); el código, en inglés.
