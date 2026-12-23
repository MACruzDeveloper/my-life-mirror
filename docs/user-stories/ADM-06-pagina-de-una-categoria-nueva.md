# Historia: La página de una categoría creada desde administración

**Referencias:** [ADM-02](ADM-02-catalogo-categorias.md) (crear categorías), [RF-49, páginas completas](RF-49-paginas-completas.md) y ADM-05 (vídeo o imagen, frase y canción de cada página).

Como administrador
Quiero darle su página a una categoría que acabo de crear, sin tocar código
Para que no se quede en «Próximamente»

## Decisiones

- **La página existe cuando tiene cabecera:** imagen e icono, siempre juntos. Sin ellos, la tarjeta sigue en «Próximamente». Quitarlos la devuelve a ese estado.
- **La imagen la genera el autor en ChatGPT.** El panel copia el prompt (con el nombre y la descripción, y las reglas de siempre: sin texto, sin marcas, rasgos y no etiquetas) y abre ChatGPT. La app no genera imágenes ni gasta crédito.
- **Nada se publica sin revisar:** se ven los dos recortes y hay que marcar que se han mirado logotipos, texto, manos y caras. La página dice que la imagen está generada con IA.
- **El recorte se hace en el navegador**, a los dos tamaños de las demás cabeceras (1672 × 941 y 828 × 466). Los archivos van a Supabase Storage, como los de ADM-05.
- **El icono** sale de una lista cerrada (`landingIcons.ts`).
- La dirección de la página es el id de la categoría en el catálogo: no tiene clave estable, que es solo de las estándar.
- **Qué lleva:** descripción, nota, experiencias, evolución, qué ayuda, comunidad (si la categoría la admite) y, si administración los sube, el bloque a todo lo ancho, la canción, y vídeos y podcasts (desde el 22 dic., gestionados en la misma pestaña «Páginas»; al eliminar la categoría se borran con ella). **No lleva** ideas ni «Conectado con»: ese contenido curado hoy solo existe para las estándar.
- Las estándar no cambian de imagen ni de icono desde el panel.

## Criterios de aceptación

1. Given una categoría creada desde administración, sin página
   When el administrador sube la imagen, marca que la ha revisado, elige icono y publica
   Then su tarjeta en «Categorías» lleva ese icono y enlaza a su página, con la imagen de cabecera

2. Given una imagen elegida
   When no se ha marcado la revisión
   Then no se puede publicar

3. Given una página publicada
   When el administrador la quita
   Then la categoría vuelve a «Próximamente» y las imágenes se borran del almacén

4. Given una persona sin rol de administración, una categoría estándar o retirada, un icono fuera de la lista o una ruta ajena
   When se intenta publicar
   Then el servidor lo rechaza
