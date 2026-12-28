# Historia: El gasto de IA en el panel de administración

**Referencias:** [RF-40](RF-40-ideas-personalizadas-ia.md) (ideas personalizadas y sugerencias con Claude, con su tope diario), [ADM-01](ADM-01-panel-administracion.md) (panel).

Como administrador
Quiero ver cuánto gasta la IA y cuánto saldo me queda, más o menos
Para recargar antes de que se acabe, sin entrar a mirarlo en la consola de Anthropic

## Decisiones

- **Una fila por llamada real** a la API (`ai_calls`): para qué era (escribir, revisar, sugerir), el modelo, los tokens y el coste estimado. **Sin id de usuario** ni nada de lo que se pidió o respondió: solo cuánto costó. Con el proveedor simulado no se guarda nada.
- **El coste es una estimación** con los precios de `ANTHROPIC_PRICES`, los mismos del log. Si Anthropic los cambia, se actualizan ahí.
- **Saldo estimado:** ninguna API da el saldo de la cuenta, así que el administrador apunta el que ve en la consola (al recargar o cuando quiera). El panel resta lo gastado desde ese apunte. Apuntar de nuevo corrige la desviación, también la de las herramientas locales que usan la misma cuenta y no pasan por la app (`eval:ai`, agentes, RAG, avatares).
- **Aviso por debajo de 1 USD** (`LOW_BALANCE_USD`). El saldo real sigue siendo el de la consola.
- Va en la función de administración que ya existe (`/api/admin/ai-spend`): no quedan funciones libres. Solo admin.
- Guardar la fila no puede romper la idea: si falla, queda un aviso en el log y la persona recibe su idea igual.
- Una cuenta sin saldo, además, sale en el log como error (RF-40, criterio 5).

## Criterios de aceptación

1. Given varias llamadas a la IA este mes
   When el administrador abre «Gasto de IA»
   Then ve el total del mes y cuánto va a cada función, con el número de llamadas

2. Given un saldo apuntado
   When ha habido llamadas después
   Then ve el saldo estimado: el apuntado menos lo gastado desde entonces

3. Given un saldo estimado por debajo de 1 USD
   When abre la pestaña
   Then ve un aviso para recargar

4. Given un usuario sin rol admin
   When pide el gasto o apunta un saldo
   Then recibe un 403 y no ve nada
