# Historia: Vida social, la página completa (RF-49)

**Referencias:** RF-49 (páginas de categoría), RF-48 (calendario), RF-41 y RF-42 (qué ayuda, qué lo pone difícil), RF-05 (exportar y borrar), RN-04, RES-09, RD-09. Es el modelo para las demás categorías (Fase 2).

Como persona que cuida su vida social
Quiero que su página me enseñe cómo voy, me dé una idea para un momento concreto y guarde a quién y qué me gusta
Para pasar de mirar la nota a quedar con alguien

## Bloques, en orden

En el centro de la imagen de cabecera, **la canción**: un botón de reproducir; al pulsarlo sale la barra (la misma de la portada, `AudioPlayer`), con un lápiz para poner un archivo propio o volver al de la app.

1. **Tu evolución:** la gráfica de Resultados, solo de esta categoría. Si no está activa o no tiene notas, no sale.
2. **Una idea para…** hoy, el fin de semana o las vacaciones. Cuatro por momento, del catálogo curado (`plannedIdeas.json`), sin IA. La primera cambia cada día; "Otra idea" pasa a la siguiente. No salen las que chocan con lo que la persona marcó en "¿Qué te lo pone difícil?". Se puede apuntar en el calendario con un día ya propuesto.
3. **Tus próximos planes:** los 3 siguientes eventos e ideas con fecha de esta categoría, con enlace al calendario.
4. **Un vídeo corto (o una imagen) a todo lo ancho**, con una frase. Sin sonido y en bucle: se reproduce al llegar y se para al salir, con botón de pausa; no arranca solo si la persona pide menos movimiento.
5. **Contactos:** la gente con la que apetece estar y, si se quiere, cada cuánto. "Hemos quedado" apunta el día de hoy y se puede deshacer; "Poner fecha" crea "Quedar con…" en el calendario.
6. **Vídeos para inspirarte.**
7. **Qué te ayuda y qué te lo pone difícil:** lo marcado en la entrevista, con enlace para cambiarlo, y los **sitios y planes favoritos**.
8. Podcasts y comunidad, como en las demás.

Los bloques 1, 2, 3 y 7 (sin los sitios y planes) son comunes: se activan por categoría en `completePages.ts`, y el 2 necesita sus ideas en el catálogo. El 4 sale donde haya vídeo o imagen.

## Decisiones

- **Contactos guarda datos de otras personas:** solo un nombre o apodo (60 caracteres), una frecuencia de una lista y el último día. La pantalla pide no poner apellidos ni teléfonos. Nunca va a la IA, no se comparte, no se analiza, y está en la exportación y en el borrado (nivel CORE de cobertura).
- **Recordatorio en la campana** (`meetingReminders.ts`): una semana antes de cumplirse el tiempo elegido (dos días, si es cada semana) y solo si no hay ya un plan con su nombre en el calendario. Cuenta desde la última vez que se vieron o, si no consta, desde que se añadió. Se calcula al abrir la app: no hay correos ni avisos del móvil.
- **La canción:** solo suena al pulsarla. La de la app es de dominio público (`categoryMedia.ts`): una canción conocida exige pagar licencia, y YouTube no deja quedarse solo con el sonido. El archivo propio se queda en el navegador de la persona (IndexedDB, `ownSongStore.ts`): la app no lo recibe, y no suena en otros dispositivos. Se borra al eliminar la cuenta desde ese navegador.
- **Administración (ADM-05, pestaña "Páginas"):** en cualquier página se puede cambiar el vídeo por otro o por una imagen, su frase en cada idioma y la canción, y volver a lo de la app. Los archivos van a Supabase Storage (depósito público `landing`, 20 MB, sin SVG), subidos desde el navegador con una dirección firmada, porque una función de Vercel no admite más de 4,5 MB. Tabla `landing_content` (**migración 0037**). La política de contenido de `vercel.json` nombra el dominio del proyecto de Supabase: si cambia el proyecto, hay que cambiarla.
- **Sin presión:** es opcional, sin color de aviso ni contador de días (RN-04). Nada de esto cambia la nota.
- **Datos:** tabla `favorites` (**migración 0036**), solo desde el servidor. Va en la función de la agenda (`/api/agenda/favorites`). Tope de 100 por persona.

## Criterios de aceptación

1. Given una idea para el fin de semana
   When se apunta en el calendario
   Then sale en "Tus próximos planes", el sábado
2. Given "Marta", persona, cada mes
   When se pulsa "Hemos quedado"
   Then la ficha dice que os visteis hoy, y sigue así al recargar; "Deshacer" lo deja como estaba
3. Given "Marta", cada mes, sin verse desde hace 23 días y sin ningún plan con su nombre
   When se abre la app
   Then la campana propone quedar y lleva a Contactos; con una fecha puesta, no avisa
4. Given la canción de la app
   When la persona elige un archivo de audio suyo
   Then suena el suyo, también al recargar, y nada se envía al servidor
5. Given un favorito de otra cuenta
   When se intenta cambiar o borrar
   Then 404, y no cambia
6. Given una persona con favoritos
   When exporta sus datos o borra su cuenta
   Then salen en la exportación, y se borran
7. Given una cuenta de administración que sube una imagen para la página
   When otra persona la abre
   Then ve la imagen en lugar del vídeo; y si no es administración, cambiarla da 403
