# Historia: Páginas de categoría y viajes en Aventura (RF-49)

**Nivel:** 2 — Spec Anchored ([10_Enfoque_SDD.md](../requirements-analysis/10_Enfoque_SDD.md))
**Referencias:** RF-49 (Could), RN-04 (la nota la pone la persona), RF-44 (diario de experiencias), RF-05 (exportar y borrar), [plan de seguridad](../security/01_Plan_Seguridad.md) (recursos externos), decisión del autor del 14 oct.

Como persona que usa la app para mirarse
Quiero guardar lo que he vivido en una categoría, como los viajes que he hecho
Para recordarlo y que me motive, aunque no cambie cómo me va ahora

## Alcance

- **"Categorías" en la cabecera:** una pantalla con todas las categorías del catálogo en tarjetas. Cada tarjeta lleva a la página de su categoría. Por ahora solo Aventura tiene página; las demás se ven desactivadas, con "Próximamente".
- **La página de Aventura:** su descripción, tu última nota en ella (con enlace a la entrevista), tus experiencias del diario en Aventura y la sección **Tus viajes**.
- **Un viaje:** un país, elegido de una lista cerrada con búsqueda (o pulsándolo en el mapa), y un año, de 1900 a dos años vista (también un viaje que se está planeando). El mes es opcional: de un viaje antiguo basta con el año. **Sin texto libre.** Se puede borrar.
- **El mapa, a todo lo ancho:** los países visitados se pintan enteros en azul marino; al pasar por encima se ve el país y cuándo se fue. Zoom con la rueda del ratón, con los botones o con el teclado. Debajo, el formulario y la lista, de más reciente a más antiguo (también la forma de verlos sin el mapa).
- **Sin recursos externos:** el mapa usa Leaflet (licencia BSD) instalado en el proyecto, y las formas de los países (Natural Earth a escala 1:50 millones, paquete `world-atlas`, licencia ISC; convertidas con `topojson-client`, ISC) van dentro de la app y se cargan solo en esta página. No se piden teselas ni nada a otro servidor, y la política de contenido no cambia. Los nombres de los países los da el navegador (`Intl.DisplayNames`) en el idioma de la interfaz.
- **La lista de países** (`agenda/domain/catalog/countries.json`, 236) se generó una vez a partir de ese mapa (con `i18n-iso-countries`, MIT, solo para la conversión; no es dependencia del proyecto): todo país elegible se puede pintar. Quedan fuera las zonas del mapa sin código propio (Somalilandia, Chipre del Norte, territorios del océano Índico, glaciar de Siachen).
- **Los recuerdos no tocan la puntuación** (RN-04): un viaje de 2015 no dice nada de cómo te va hoy. Tampoco se envían a la IA ni se comparten.
- **Datos (RF-05):** los viajes se exportan y se borran con la cuenta.
- **Fuera de alcance:** subcategorías con nota propia; ciudades (necesitarían un servicio externo de búsqueda o un catálogo de decenas de miles de lugares); fotos; editar un viaje (se borra y se crea otro).

## Criterios de aceptación

1. Given una persona con sesión
   When pulsa "Categorías" en la cabecera
   Then ve una tarjeta por categoría del catálogo; la de Aventura lleva a su página y las demás están desactivadas

2. Given la página de Aventura
   When se abre
   Then se ven su descripción, la última nota en Aventura (o una invitación a puntuarla), las experiencias del diario en Aventura y la sección "Tus viajes"

3. Given la sección "Tus viajes"
   When se elige un país, un año y, si se quiere, un mes, y se añade
   Then el país se pinta en el mapa y el viaje sale en la lista, también tras recargar, y ninguna puntuación cambia

4. Given un país que no está en la lista, un año fuera de rango o un mes que no existe
   When llega al servidor
   Then se rechaza

5. Given la página de Aventura
   When se abre el mapa
   Then no se hace ninguna petición a otro dominio

6. Given un viaje
   When se borra
   Then desaparece del mapa y de la lista

7. Given una persona que exporta sus datos o borra su cuenta
   When lo hace
   Then sus viajes salen en la exportación y desaparecen con la cuenta

## Las páginas de las demás categorías (preparado el 2 nov. 2026, a petición del autor)

Las doce categorías estándar tienen página. Las ocho que faltaban (Finanzas, Vida social, Pareja, Sexo, Familia, Salud, Tecnología y Formación; Sexo se retiró el 18 dic. y Trabajo ocupó su sitio) usan la plantilla común: descripción, tu nota, tus experiencias y los vídeos que añada la administración. No hay secciones nuevas ni cambios en el servidor o en la base de datos.

- **"Próximamente"** queda solo para las categorías creadas desde el panel, que no tienen clave ni página.
- **Imagen de cabecera en todas** (terminadas el 5 dic.): hechas por el autor con ChatGPT, cinco escenas realistas por categoría en franjas diagonales, con `deporte-1672.webp` adjunta como referencia de composición y luz. Antes de usarlas se tapan logotipos con PIL (una manzana en un portátil y en una tablet, entre otros) y se comprueba que la zona del título es oscura. Van en `src/assets/categories/<clave>-1672.webp` y `-828.webp`, y en `categoryHeroes.ts`, que exige una por página: una página nueva no compila sin su imagen. Tecnología lleva el aviso al pie de parecido con marcas (gafas de realidad virtual y dron), como Deporte. En Sexo, la primera versión, más sugerente, la rechazó ChatGPT; la publicada habla de romance y complicidad (manos, siluetas, dos copas), sin cuerpos.
- **Mientras cargan las categorías de la persona**, "De la comunidad" no se enseña: hasta entonces no se sabe si la categoría es sensible.
- **"De la comunidad"** no sale en las categorías sensibles ni en las excluidas de la IA (Pareja): en ellas no se puede compartir (RF-43).

### Criterios de aceptación

1. Given la pantalla de Categorías
   When se abre
   Then las doce categorías estándar son enlaces a su página y una creada desde el panel sigue como "Próximamente"

2. Given una de las páginas nuevas, como Salud
   When se abre
   Then se ve con su título y su descripción sobre su imagen de cabecera, con la etiqueta "Imagen generada con IA"

3. Given las páginas de Pareja y Salud
   When se abren
   Then no tienen el bloque "De la comunidad"; la de Finanzas, sí

## Alternativa descartada

Añadir el marcador del mapa al guardar una experiencia de viaje en el diario: no queda claro para la persona y mezcla dos cosas. El diario habla de cómo te va ahora; un viaje es un recuerdo de cualquier fecha. Los recuerdos van aparte, en la página de la categoría.
