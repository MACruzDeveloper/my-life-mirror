# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/).
Este proyecto sigue [Versionado Semántico](https://semver.org/lang/es/). Hasta la `1.0.0` (primera entrega a producción, 29 sept. 2026) fue `0.x`, en desarrollo inicial. Desde entonces: MINOR = funcionalidad nueva, PATCH = corrección, MAJOR = un cambio que obligue a migrar datos o rompa lo existente.

## [Sin publicar]

### Añadido

- **Capítulos tras registrarse: la primera vez, Inicio es una página seguida, como la portada.** Arriba, la bienvenida (capítulo 1, la mañana siguiente, una silla vacía frente al espejo): la foto a toda la pantalla, el texto a la izquierda con el estilo de la portada ("Empecemos por *conocerte*") y dos botones, "Empezar mi entrevista", que baja a ella (desactivado hasta que la entrevista se ha cargado), y "Cómo funciona", que abre una ventana que crece desde el botón. Debajo, los tres pasos de la primera entrevista, cada uno de al menos una pantalla: la introducción (capítulo 2, sentada frente al espejo con la libreta), con sus pasos en filas numeradas; las categorías (capítulo 3, otra persona frente a una estantería); y las preguntas, sobre el capítulo 4 (al atardecer, una tercera persona escribe en la libreta frente al espejo), **una categoría cada vez**, como una conversación en una tarjeta clara: la pregunta y los números del 1 al 10, con el elegido en grande a su derecha; debajo, lo opcional; «Guardar y seguir» pasa a la siguiente y «Saltar por ahora», sin guardar. Al lado, la lista numerada de tus categorías dice dónde estás y deja volver a una; sustituye, la primera vez, a la barra de accesos con «Guardar todo» y a «Tu progreso». Al acabar, «Ver mi panel». Guardar la primera puntuación no cambia la página por el panel hasta volver a entrar (`useFirstVisit`). En "Mi perfil", la primera entrevista es la misma página seguida, a toda la pantalla y sin el menú lateral (`ProfileFrame`, `usePageFrame`). La cabecera va transparente sobre las fotos y, fuera de la portada, no se queda fija: se va con la página. Al entrar, cada foto se acerca despacio 5 s (quieta con «reducir movimiento»). Imágenes generadas con IA (ChatGPT), y así se dice al pie.
- **Cuentas Premium, anunciadas en el registro:** "Próximamente, cuentas Premium. Crear tu cuenta ahora es gratis." Solo el aviso (RN-11); el plan aún no existe.

### Cambiado

- **Cabecera:** los enlaces, en letra fina (300) y el de la página actual en normal (400). Con sesión, "Acerca de" también está en la navegación. El nombre de la cuenta, en blanco como el resto; el idioma elegido se distingue solo por el grosor, sin subrayado. Mientras se comprueba la sesión, la cabecera y los botones de la portada salen ya como la última vez en este navegador (el nombre, el avatar y si es administrador, nunca el email; se borra al cerrar sesión): ya no saltan de la versión sin cuenta a la de la cuenta.
- **Sin saltos al cambiar de pantalla, en toda la app:** la pantalla anterior se queda a la vista hasta que la nueva está lista, en vez de medio marco (el menú lateral, la cabecera) con el indicador de carga en el centro. Una sola espera para todas las pantallas, la de `App.tsx`; ningún marco tiene la suya. Las pantallas principales se descargan cuando el navegador queda libre, y al apuntar a un enlace, esa pantalla y sus datos se adelantan a la caché (`routePreload.ts`). Los gráficos de Inicio dejan su hueco mientras llegan, sin indicador, y el indicador de carga de una pantalla solo sale si la espera pasa de 400 ms.
- **Entrevista al actualizar:** las respuestas, planas (sin relleno ni esquinas redondeadas), y los números del 1 al 10 solo con su borde. En móvil, «Guardar todo» va en su propia línea, bajo los accesos.
- **Fondo de las páginas:** Linen (`#FAF6F0`), cálido y algo más claro que Anti-Flash.
- **"Acerca de":** en el pie, "Acerca de" (lleva a "Sobre el proyecto"); los números de "Cómo funciona", en el azul de acento en toda la app; más aire bajo "Tu privacidad en 5 segundos".
- **"Acerca de": "Cómo funciona" y "Sobre el proyecto" en una sola página**, con dos pestañas. Cada pestaña conserva su dirección (`/como-funciona`, `/sobre-el-proyecto`), su HTML prerenderizado y su canónica. En la cabecera, "Acerca de" sustituye a "Cómo funciona" y sale marcada en las dos.

### Seguridad

- **SEC-07: caducidad de los datos.** Las notas de las puntuaciones, las experiencias del diario (también las compartidas) y las decisiones se borran solas pasado el plazo que elige cada persona en "Privacidad y datos": 3, 6 o 12 meses (12 por defecto), o nunca. De una puntuación se borra solo la nota. Lo borra la base cada día (`public.expire_data`, con `pg_cron`; migración `0068_caducidad_datos.sql`), sin usar funciones de Vercel ni la clave de cifrado. Una semana antes avisa la campana; las cuentas que ya existían reciben el plazo con 30 días de margen y un aviso. Las cuentas sin actividad en 12 meses se avisan al administrador en su campana y salen como "Inactiva" en el panel; no se borran solas. La actividad cuenta también con la sesión renovada (`profiles.last_active_at`, como mucho una escritura al día). La política de privacidad pasa a la versión 2026-12 con el apartado "Cuánto tiempo se guardan".

### Corregido

- **Panel de administración:** "Alta" y "Último acceso" salían siempre vacías porque la interfaz leía campos que la API no envía (`createdAt`, `lastSignInAt` en vez de `creadoEn`, `ultimoAcceso`).

## [1.11.0] - 2026-12-30

### Seguridad

- **SEC-06: «¿Dónde te ves?» de Trabajo, cifrado.** Guardaba una nota libre por horizonte (5, 10 y 20 años) y se había quedado en claro. La migración `0067_cifrado_trabajo_futuro.sql` pasa la columna `work_profiles.future` a texto; el repositorio la cifra entera y está en `ENCRYPTED_COLUMNS`, así que `encrypt:existing` cifra lo que ya hubiera. El E2E de Trabajo comprueba que en la base no se lee la nota.

### Añadido

- **Textos de confianza.** "Tu privacidad en 5 segundos" (`PrivacyAtAGlance`): seis puntos con icono (solo lo ves tú, lo íntimo cifrado, en la UE, lo que nunca pedimos, la IA solo si quieres, lo descargas o lo borras), al principio de la política de privacidad y en "Cómo funciona", también en su HTML prerenderizado. Una línea discreta en la segunda pantalla de la portada, que lleva a la política; una frase bajo el botón de registro y otra al empezar la entrevista. La política gana el apartado "Dónde se guardan y cómo se protegen" (UE, cifrado de SEC-06, sin analítica). Cada frase está comprobada en el código: la IA puede recibir una experiencia que el usuario pida analizar (RF-45), así que no se dice que nunca reciba lo que se escribe.

### Cambiado

- **Política de privacidad:** "Qué datos recopilamos", en una introducción, una lista por categoría y un cierre (antes, un solo párrafo); en Contacto, el email de contacto (`CONTACT_EMAIL`, en `seo.ts`), con su enlace.
- **Alineación:** la política, "Cómo funciona" y "Sobre el proyecto", a la izquierda dentro del ancho de página, como las demás, con las migas alineadas con el contenido.
- **Sonido de la portada, activado por defecto.** El navegador no deja sonar hasta el primer clic, toque o tecla: hasta entonces el altavoz se ve apagado, y suena en cuanto la persona toca la página. Si el primer gesto es pulsar el altavoz, lo enciende en vez de apagarlo.
- **Portada sin sesión:** la cabecera ya no repite "Iniciar sesión" y "Crear cuenta", que están en la primera pantalla. El candado de la línea de confianza, a la altura de la primera línea.
- **Avisos:** lo importante en negrita (la categoría, el título, la fecha; lo escrito por el usuario sigue siendo texto), líneas más juntas (variante `compact` del tema) y barra de desplazamiento discreta, la misma de la entrevista, ahora en `skin.css` (`.mlm-soft-scrollbar`).

## [1.10.0] - 2026-12-30

Los datos íntimos, cifrados en la base con una clave que vive en el servidor. Migración `0066`; variable nueva en Vercel: `DATA_ENCRYPTION_KEY`.

### Seguridad

- **Datos íntimos cifrados (SEC-06):** el texto libre (notas, experiencias, decisiones, eventos, personas, fechas, retos, hitos, el trabajo soñado), las puntuaciones, todo lo de Pareja, Salud y Espiritualidad, las finanzas y el perfil se guardan cifrados (AES-256-GCM) con una clave que vive en el servidor, no en la base: una copia de la base, sola, no se puede leer. En la app y en la exportación se ven igual que antes. Migración `0066` y `npm run encrypt:existing` para lo que ya había. **Antes de desplegar:** crear `DATA_ENCRYPTION_KEY` en Vercel (y guardarla también fuera), aplicar la migración, y después cifrar lo existente.

## [1.9.0] - 2026-12-30

La portada en el móvil: el túnel del espejo también en móvil y tableta, con su imagen y los bocadillos recolocados; sin él, la foto se acerca al cristal solo con CSS. Flecha para volver al principio, segunda imagen con la mujer en el centro, y arreglos de saltos, cortes, pie de página y avisos de IA. Sin migraciones ni variables nuevas en Vercel.

### Añadido

- **Portada, flecha de vuelta:** en la segunda parte, «Volver al principio», abajo en el centro: la misma flecha hacia arriba, que parpadea igual y sube igual de despacio (en escritorio, por el túnel al revés).
- **Portada en móvil y tableta, el túnel del espejo:** como en escritorio, al bajar se cruza el espejo, con la imagen del móvil y los bocadillos recolocados para la pantalla en vertical. No se carga con «reducir movimiento», con ahorro de datos, sin WebGL2 o en un móvil con poca memoria.
- **Portada sin túnel, cruzar el espejo con CSS:** en esos casos, al bajar la foto se acerca al cristal del espejo y se oscurece mientras sube el amanecer, que llega un poco grande y se asienta (animaciones ligadas al desplazamiento, sin WebGL); en los navegadores que no las tienen, la cortina de siempre.

### Cambiado

- **Portada, segunda imagen:** la mujer, ahora en el centro, mirando al amanecer: al salir del túnel, la mirada va al centro y ahí está ella, como si saliera del reflejo (antes aparecía a la derecha). Generada con IA por el autor. El velo de arriba, algo más denso (0,4): el cielo es más claro y la cabecera se queda en 5,4:1 en escritorio y 5,7:1 en móvil.

### Corregido

- **Portada en móvil:** al bajar, la imagen de la primera pantalla daba un salto al esconderse la barra del navegador y su velo dejaba un corte. El fondo fijo mide ahora siempre la pantalla con la barra escondida, así que ni cambia de tamaño ni se reencuadra.
- **Portada en escritorio, corte al empezar a bajar:** donde acababa la primera pantalla y empezaba el túnel se veía una línea, sobre todo junto a la línea de luz del espejo y en pantallas de alta densidad: el túnel la dibujaba con más resplandor que el CSS. Ahora, hasta que el túnel empieza a moverse, se ve la propia primera pantalla a través de él, y el túnel aparece con un fundido corto.
- **Portada, pie de página en escritorio:** había perdido su fondo blanco y dejaba ver la foto de la primera pantalla: su fondo fijo, que ahora se ve a través del túnel, queda recortado a la portada.
- **Portada, avisos de IA en móvil:** la flecha de volver al principio quedaba 22 px a la derecha del centro (el parpadeo pisaba su centrado) y se montaba en el aviso «Imagen generada con IA» en pantallas estrechas. Y con el sonido activado, el aviso de la música va junto al de la imagen, en un solo texto: al lado del altavoz cruzaba la flecha.
- **Portada, flechas:** al pasar el ratón crecen un poco, como los demás botones sobre una imagen, y siguen parpadeando. Dejan de parpadear al moverse en su dirección o al llegar con el teclado, y vuelven a su sitio suavemente (antes, de un salto).

## [1.8.0] - 2026-12-29

La portada nueva: la línea de luz, el espejo que responde al ratón y, al bajar, el cruce del espejo por un túnel de reflejos hasta la segunda imagen, con música opcional; las cabeceras de categoría entran por franjas; vídeos e imágenes nuevos en Formación, Trabajo, Espiritualidad y Respira. Sin migraciones ni variables nuevas en Vercel.

### Añadido

- **La línea de luz de la portada** ([plan de la portada](docs/plans/portada-threejs.md), fase 5): al cargar, la línea entre los dos reflejos se enciende desde el centro con un destello que se queda en halo, solo con CSS y sin JavaScript. El lema, quieto: con la entrada de los títulos se veía dos veces (al cargar y al montarse la app sobre el HTML ya pintado). Los botones sobre una imagen (portada y cabeceras) crecen un poco al pasar el ratón, con un fundido lento del fondo; también el play de «Escuchar la presentación». Con «reducir movimiento», la línea ya está encendida y quieta. La línea queda debajo del degradado, que pasa a una capa propia de `FixedBackdrop`, así que el contraste del texto no cambia; ahí irá también la escena de la fase 6.

- **El espejo de la portada responde al ratón** ([plan de la portada](docs/plans/portada-threejs.md), fase 6; prototipo): en escritorio, con el ratón sobre el espejo, un brillo frío recorre el cristal y el reflejo se ondula un poco alrededor del puntero; la figura, delante del espejo, no se deforma. A la vez llueve en el ventanal, más fuerte con el ratón a la izquierda y más suave junto al espejo, sin mojar a la figura ni la planta; al pararse el ratón, vuelve la foto. Three.js (MIT), en un archivo aparte de 138 kB con gzip que solo se descarga al primer movimiento del ratón, nunca en móvil ni con «reducir movimiento». Si no llega, se queda la foto.

- **Cruzar el espejo al bajar por la portada** ([plan de la portada](docs/plans/portada-threejs.md), fase 7): en escritorio, entre las dos partes, la cámara se acerca al espejo y entra en un túnel de reflejos: el espejo dentro del espejo, cada vez más pequeño y más frío, con pensamientos en bocadillos repartidos por la pantalla, cada uno junto a un reflejo y con la punta hacia la figura más cercana («No llego a todo», textos de prueba). Con el sonido activado (abajo a la izquierda, apagado al entrar), suena un piano con órgano de fondo, en bucle de 16 s sin cortes, todo el rato hasta que se desactiva, con el aviso «Música generada con IA (ElevenLabs)». Preparadas, pero apagadas hasta tener las seis (`TUNNEL_VOICES_ON`), las voces susurradas de cada pensamiento al aparecer su bocadillo, solo al bajar y una a la vez. Al fondo se abre una luz cálida y un anillo líquido deja ver el amanecer de la segunda parte, mientras sube su descripción. Lo mueve solo el desplazamiento (unas cuatro pantallas), suavizado para que la rueda del ratón no vaya a saltos; empieza en la foto y acaba en la segunda imagen, sin que se note el paso. La flecha parpadea suave para que se vea que se puede pulsar, hasta que se pasa el ratón por ella, se llega con el teclado o se baja; baja despacio (hasta 8 s) y se para si se toca la rueda, una tecla o la pantalla. Al llegar, la descripción entra palabra a palabra. Usa el Three.js de la fase 6 (el túnel suma 2,9 kB gzip) y se pide al primer gesto; en móvil, con «reducir movimiento» o sin WebGL2, la cortina de siempre. Sin GSAP: no hacía falta.

- **Las cabeceras de las páginas de categoría entran por franjas:** al abrir la página, las cinco escenas diagonales de la imagen llegan deslizándose por su inclinación, por turnos desde abajo y desde arriba, y encajan en algo más de 2 s, una sola vez. Solo CSS: las cinco franjas son la misma imagen recortada (`clip-path`), que se descarga una vez; las líneas entre ellas se midieron en cada imagen (`strips` en `categoryHeroes.ts`). Con «reducir movimiento», la imagen quieta; las imágenes subidas desde administración, también.

### Cambiado

- **Formación y Trabajo, vídeos nuevos:** en Formación, un vídeo en lugar de la imagen generada con IA: una chica explica un esquema en un rotafolio a dos compañeros (Pexels 9034414); en Trabajo, una línea de montaje de motores, para variar de los vídeos de oficina (Pexels 29351001). Los dos con Pexels License, de 8 s, a 720p y sin audio (1,6 y 2,1 MB).

- **«Respira», en Salud, con foto de fondo:** alguien sentada en el suelo mirando por un ventanal a un jardín (Pexels 20584389, Pexels License), recortada para dejar fuera una cámara con logotipo, un ventilador con etiqueta y una escultura, con un velo oscuro como el de «Medita ahora». El texto se lee a 7,4:1 o más.

- **Cabeceras de categoría más claras:** el velo oscuro deja ver más la imagen en el centro y sigue más denso donde va el texto. Contraste medido en las doce, en móvil y escritorio, en la zona más clara: el título y la descripción, a 4,5:1 o más.

- **Bloque de vídeo o imagen, sin frase en móvil:** a ese tamaño no se leía bien sobre casi ningún vídeo (de 2,8 a 3,2:1); queda la imagen con su botón de pausa. En escritorio, igual que antes.

- **Espiritualidad, vídeo en lugar de imagen:** el bloque a todo lo ancho de la página pasa de la imagen generada con IA a un vídeo de unos pies descalzos caminando despacio por un campo al atardecer (Mixkit 47673, licencia libre de Mixkit), sin meditar, que ya sale en la página. Recortado a 14 s, a 720p y sin audio (1,9 MB, como los demás).

- **Imagen de la portada:** en plano abierto, la figura, de espaldas en una sala fría y con lluvia, frente a un espejo entero en el que su reflejo, sereno, está en la misma sala al amanecer (ruido y claridad, hacia «cruzar el espejo» del [plan de la portada](docs/plans/portada-threejs.md)). La línea de luz se enciende sobre el canto del espejo. La segunda pantalla tiene ya la suya, el otro lado del espejo: la misma sala, invertida como un reflejo y al amanecer, con ella de espaldas mirando la ciudad (33 kB en escritorio y 25 en móvil, recortada hacia ella). Con un velo algo más oscuro arriba, para que la cabecera se lea sobre el cielo (5,3:1 o más). Pesa 60 kB en escritorio y 28 en móvil (antes 56 y 31). La imagen para compartir en redes (`og-image.jpg`, 1200×630) es ahora un recorte de esta, centrado en la figura y el espejo.


### Corregido

- **Scroll horizontal en Trabajo** (y en cualquier página con muchos enlaces externos): el aviso oculto «se abre en una pestaña nueva» tenía `width: 1`, que en MUI es el 100 % y no 1 px, así que cada aviso ocupaba todo el ancho fuera de la pantalla. Ahora todos los textos solo para lectores de pantalla usan `VISUALLY_HIDDEN` (`shared/ui/visuallyHidden.ts`).

## [1.7.0] - 2026-12-28

El diario de decisiones (apuntar, revisar y lo que se repite) y «Ayúdame a decidir»; el gasto de IA en el panel de administración; la auditoría de accesibilidad y el espaciado en rem; la query de la API validada con Zod; i18next 27 y react-i18next 18. **Dos migraciones, 0064 (gasto de IA) y 0065 (decisiones), que tienen que estar en la base real antes de desplegar.** La política de privacidad añade las decisiones a los datos que se guardan; su versión (`CURRENT_POLICY_VERSION`) no cambia, por decisión del autor.

### Añadido

- **Diario de decisiones** ([RF-51](docs/user-stories/RF-51-diario-de-decisiones.md)): en Resultados, «Tus decisiones». Se apunta qué se decidió, cuándo y, si se quiere, la categoría, qué o a quién se tuvo en cuenta (de los padres a «A cara o cruz»), cómo se decidió y si había alternativas; y cuándo revisarla, de «mañana» a «en un año» o un día concreto. Al llegar ese día, pregunta por separado cómo salió y si se volvería a decidir igual, y dice lo que significan juntas (salir bien no es haber decidido bien). «Aún no se sabe» la aplaza. Avisa en la cabecera, sale en el calendario y en los próximos planes de su categoría, y tiene una línea en Inicio. El título es privado: no va a la IA ni se comparte. Entra en la exportación y se borra con la cuenta. Tabla nueva `decisions` (**migración 0065: aplicarla en la base real antes de desplegar**), en la función de categorías. La política de privacidad lo cita entre los datos que se guardan.
- **«Lo que se repite» en el diario de decisiones** ([RF-51](docs/user-stories/RF-51-diario-de-decisiones.md), parte A): desde 8 decisiones revisadas, unas pocas frases contadas con reglas fijas sobre las que salieron bien y, aparte, las que repetirías: qué tuviste en cuenta, cómo decidiste y si había alternativas («De tus 7 decisiones que salieron bien, en 5 tuviste en cuenta «Amigos»»). Siempre como algo que aparece, no como consejo; sin IA. Antes de 8, cuántas llevas.
- **«Ayúdame a decidir»** ([RF-51](docs/user-stories/RF-51-diario-de-decisiones.md), parte C): en Resultados, junto a «Apuntar una decisión», un recorrido paso a paso para una decisión que aún no está tomada: las opciones (con «Esperar» y «No hacer nada» sugeridas), pros y contras con su peso y una balanza que se inclina hacia lo que pesa más, 10 minutos / 10 meses / 10 años, imaginar que salió mal, lo que te funcionó antes (con al menos tres decisiones del diario que repetirías) y con qué te quedas, que se puede apuntar en el diario con el título ya escrito. Nada de lo escrito se guarda ni se envía, y no usa IA. En Inicio, la tarjeta «¿Tienes que decidir algo?», al lado de «Hace tiempo que no miras» o, si esa no se ve, en la columna de «Tu equilibrio».
- **Gasto de IA en el panel de administración** ([ADM-07](docs/user-stories/ADM-07-gasto-de-ia.md)): pestaña nueva con el gasto del mes, en total y por función (escribir ideas, revisarlas, sugerencias del diario), y un saldo estimado: el que se apunta de la consola de Anthropic menos lo gastado desde entonces, con un aviso por debajo de 1 USD. Cada llamada real guarda sus tokens y su coste estimado, sin id de usuario ni nada de lo que se pidió (migración 0064); con el proveedor simulado, nada. En la función de administración que ya existía.
- **Verificación de Google Search Console:** el archivo `public/googled23cc85697989405.html`, que Google pide para reconocer al autor como propietario del sitio y leer el sitemap. No se borra ([informe SEO](docs/informe-seo.md), «Estado»).

### Cambiado (accesibilidad)

- **Espaciado en rem:** los márgenes y huecos de toda la app crecen con el tamaño de letra que cada persona elige en su navegador, igual que el texto (WCAG 1.4.4). Con la letra por defecto no cambia nada (comprobado píxel a píxel en Inicio, Resultados, Categorías, una página de categoría y la entrevista, en móvil y escritorio). En la cabecera del móvil, con letra grande, el logo se corta con «…» en vez de dejar fuera el menú, que ya se salía antes del cambio.
- **Auditoría de accesibilidad** ([informe](docs/informe-accesibilidad.md)): de 128 avisos de axe a 2. Cada pantalla tiene ahora su `main` y un enlace «Saltar al contenido» al empezar a tabular; el selector de idioma, los enlaces a Google Maps y el menú del perfil en móvil se anuncian empezando por lo que se ve (WCAG 2.5.3); los botones de zoom del mapa de viajes, en el idioma de la app; los títulos de la entrevista, en orden; y los enlaces que abren otra pestaña lo dicen al lector de pantalla. El contraste de «Escuchar la presentación» sobre la imagen de la portada se deja como está, por decisión del autor.
- **Portada:** menos espacio bajo el lema (0,2em) y bajo el audio (10 px).
- **La portada ya no repite el lema al lector de pantalla:** la primera parte no se anuncia como región con su nombre; el lema queda solo en el h1.
- **Inicio en móvil: «Tu equilibrio» va primero**, antes de las ideas, porque es el bloque más importante. En escritorio no cambia: el radar a la izquierda y las ideas a la derecha.
- **Ideas de Salud revisadas:** la de estirar ya no fija una pauta por horas ni da por hecho que se puede poner de pie («Cuando lleves un rato sin moverte, haz una pausa de un minuto para estirarte o cambiar de postura»). La de salir a la luz del día ya no se le propone a quien marcó que salir de casa le cuesta, ni la de apuntar cómo se despierta a quien le cuesta apuntar cosas.
- **E2E con la API, sin reintentos en GitHub:** tras la limpieza de los tests, las últimas ejecuciones pasaron todas a la primera; un fallo intermitente se ve en vez de esconderse.
- **i18next 27 y react-i18next 18**, juntas: react-i18next 18 necesita i18next 27, y por separado (las PR #101 y #103 de Dependabot) no se podían instalar o no compilaban. El único cambio en el código: i18next 27 ya no acepta opciones vacías (`undefined`) al traducir (calculadora de Finanzas).
- **Icono de los avisos:** la cabecera usa un timbre de recepción (`RoomServiceOutlined`) en lugar de la campana.
- **Inicio en móvil, más ligero:** los gráficos se dibujan al acercarse a la pantalla, no todos al cargar, y el pie ya no salta cuando llega el contenido (el indicador de carga ocupa una pantalla).

### Cambiado (seguridad)

- **La query de la API se valida con Zod** (seguridad): los 19 sitios que leían `?id=`, `?category=`, `?habit=`… a mano declaran ahora su esquema, con su `.max()`, y la plantilla responde 400 si falta o no encaja, antes de llegar al caso de uso (antes, un `id` vacío o demasiado largo llegaba hasta él y solía ser un 404). La interfaz siempre los manda bien, así que no cambia nada para quien usa la app. La documentación OpenAPI recoge ahora esos parámetros.

### Corregido

- **Las páginas de categoría ya no saltan al llegar el vídeo del medio:** mientras se sabía si administración lo había cambiado, el bloque del vídeo o la imagen (420 px en móvil, 600 en escritorio) no estaba, y al llegar empujaba todo lo de debajo. Quien ya había bajado, o un enlace como «Ver las ideas» de Voluntariado, lo perdía de vista. Ahora guarda su sitio mientras carga, también en las páginas públicas. Era lo que hacía fallar a veces el E2E de Voluntariado, que ahora retiene esa respuesta a propósito para comprobarlo siempre.
- **Iniciar sesión con el servidor caído ya no dice «Email o contraseña incorrectos»:** si Supabase no responde (sin conexión, caído o con la base pausada), el inicio de sesión responde 503 y la pantalla dice que no se puede conectar y que no es la contraseña. Con credenciales que no valen, el mismo mensaje sin pistas de siempre (SEC-01). El *smoke* de producción, que daba por buena la conexión con Supabase con ese 401, avisa ahora de una base pausada.
- **Si la IA no responde, la idea lo dice** (RF-40): con el proveedor caído, sin saldo o tardando demasiado, la idea original lleva ahora un aviso («Ahora no se ha podido personalizar con IA») en lugar de caer sin decir nada; si el filtro o la revisión descartan el borrador, sigue sin aviso. Al volver a abrir esa idea se prueba otra vez, en vez de quedarse con la original hasta recargar la página. La cuenta sin saldo queda en el log como error, para recargarla.
- **Diario de decisiones: «Cancelar» ya no dice «✓ Apuntada»** al cerrar el formulario sin guardar.
- **Inicio ya no salta al llegar el nombre:** el saludo esperaba al perfil después de pintarse, y con el nombre podía pasar a dos líneas y empujar todo lo de debajo. Ahora Inicio espera al perfil, que se pide a la vez que las puntuaciones.
- **Pareja y Salud confirman lo elegido nada más entrar:** si se elegía algo antes de que llegaran las categorías, se guardaba (1.6.0), pero no salía «Guardado» ni el enlace a lo que cambia, porque la sección decidía con lo que sabía al pulsar. Ahora lo decide el resultado del guardado.

## [1.6.0] - 2026-12-25

La app se puede ver antes de crear una cuenta: portada nueva y páginas públicas de las categorías, con SEO y GEO (HTML prerenderizado, datos estructurados, «Sobre el proyecto», `llms.txt`). Tokens de diseño y fuente propia (Titillium Web), cada pantalla en su propio archivo, el inglés bajo demanda, «reducir movimiento» en toda la app y la campana de avisos en una sola llamada. Sin migraciones de base de datos ni cambios en la política de privacidad.

### Añadido

- **SEO básico** ([informe SEO](docs/informe-seo.md), apartado 2.1): descripción, Open Graph con imagen propia y datos estructurados en `index.html`; `robots.txt` y `sitemap.xml` con las páginas públicas; `noindex` en la cabecera de lo privado y de las pantallas de cuenta; título, descripción y dirección canónica en cada página pública (`PageMeta`), y una página «Esta página no existe» en lugar de la pantalla en blanco. **Prerender:** al construir, cada página pública (portada, categorías, «Cómo funciona», ayuda y privacidad) tiene su propio HTML con su título, vista previa y contenido general, para los buscadores, las vistas previas al compartir y los asistentes de IA, que no ejecutan JavaScript (`scripts/prerender.mjs`).
- **GEO:** página «Sobre el proyecto» (quién la hace, cómo se escribe y revisa el contenido, qué hace la IA y qué no, lo que la app no es y la fecha de revisión), enlazada en el pie de todas las páginas; preguntas frecuentes en «Cómo funciona»; datos estructurados del sitio, la app y su autor, y por página (migas, lista de categorías, preguntas frecuentes, «Sobre el proyecto»), y un `llms.txt` para los asistentes de IA, generado con el prerender.
- **La app se puede ver antes de crear una cuenta** ([UX-15](docs/user-stories/UX-15-paginas-publicas.md)): una sola cabecera para toda la app; sin sesión, con Categorías, Cómo funciona, el idioma, Iniciar sesión y Crear cuenta (en la propia portada, el logo no es un enlace). `/categorias` y `/categorias/:clave` sirven a los dos: sin sesión, cada categoría enseña qué se puede hacer en ella, su imagen, frase y canción, los vídeos y podcasts, «Para explorar», las páginas relacionadas y una invitación a crear la cuenta. «Cómo funciona» pasa a su página (`/como-funciona`). En el servidor, los textos del catálogo, el contenido de las páginas y los vídeos pasan a ser públicos con una plantilla nueva de solo lectura (`publicReadHandler`), en sus funciones de siempre.
- **Portada nueva:** el lema, grande y en dos líneas («Un espejo *honesto*, / no un *examen*.», con una palabra de cada línea en cursiva con serifa), una frase corta, el audio y los botones; al bajar, la descripción se desliza a la izquierda con el enlace a «Cómo funciona». Con sesión, la cabecera lleva el menú de la cuenta con «Cerrar sesión». Se quita «Selecciona idioma» y el selector con banderas: solo ES / EN, en la cabecera. El audio va encima del lema; los botones, «Crear cuenta» e «Iniciar sesión»; la flecha baja despacio (1,6 s) para que se vea cómo una imagen tapa a la otra, y la cabecera no lleva fondo en la portada tampoco al bajar. En el menú de la cuenta, «Sobre MyLifeMirror» pasa a «Cómo funciona».
- **Las páginas de categoría se ven al instante:** la cabecera y el hueco de la imagen, con el indicador de carga, se pintan antes de que llegue el código de la página. Desde Categorías, ese código se descarga al abrir la lista, y la imagen de una categoría al pasar el ratón o el dedo por su tarjeta (solo la de esa: las doce son 2 MB).
- **Sin sesión, la cabecera de cada categoría** baja el título y la canción hacia el pie de la imagen (no hay tarjetas debajo), con el velo más denso abajo para que el texto se lea. En la portada, «Crear cuenta» pierde el borde claro: junto al botón oscuro parecía de otro tamaño, aunque miden lo mismo.
- **La respiración guiada dice qué toca** («Medita ahora» en Espiritualidad y «Respira» en Salud): dentro del círculo, bajo el tiempo, se alternan «Coge aire» (4 s) y «Suelta» (6 s), con su mismo ciclo y su misma pausa. Con «reducir movimiento» el círculo sigue quieto, pero el texto cambia igual, de golpe: antes la guía desaparecía. Los avisos no se leen en voz alta (cambian cada pocos segundos); la instrucción fija explica el ritmo sin depender de ver el círculo.
- **Radar «antes y ahora»** (RF-15, ampliado): en «Tu equilibrio», el botón «Comparar con el principio» añade la primera nota de cada categoría en naranja y discontinua, con una leyenda a la derecha del radar que tiene su sitio reservado para que nada salte; el botón se ve pulsado y una frase explica qué hace. «Ver datos» tiene ahora aspecto de botón en todos los gráficos. Sin colores de «mejor» o «peor» (RN-04). La descripción, el tooltip y la tabla «Ver datos» incluyen las dos notas y la fecha de la primera. Solo se ofrece si alguna categoría tiene más de una nota. Se compara con la primera nota y no con una fecha fija porque ECharts dibuja un eje sin valor como un 0.

### Cambiado (diseño)

- **Tokens de diseño en el tema** ([revisión de diseño](docs/design-review.md)): escala del acento (`ACCENT_SCALE`), grises (`NEUTRAL`), variantes de los colores con significado (`SEMANTIC`), movimiento (`MOTION`) y anchos (`LAYOUT`, en `shared/ui/layout.ts`). Los grises y amarillos escritos a mano en la entrevista, las ideas y los gráficos salen ahora de ahí, y los `maxWidth: 1100` sueltos, de `LAYOUT.page`.
- **Fuente propia: Titillium Web** (elegida frente a Jost tras compararlas en la app), alojada en el proyecto (sin CDN), solo con los pesos 400, 600 y 700 (36 kB), y con un respaldo de métricas ajustadas para que el texto no salte al cargar (`shared/ui/fonts.ts`). El cuerpo sube a 17 px y el peso «medio» de MUI pasa a 600, porque Titillium no tiene 500. Hasta ahora no había ninguna y cada sistema ponía la suya (Helvetica, Arial o Roboto). La usan también los gráficos; el texto de las ideas sigue en Georgia, ahora desde un solo token (`FONT_QUOTE`).
- **Escala tipográfica**: tamaños que crecen con la pantalla y una jerarquía fija en todas las pantallas (título de página, de bloque y de tarjeta), con una variante `display` para la portada y las cabeceras de categoría. Se quitan los `fontSize` y `fontWeight` escritos a mano en los títulos; el texto de tarjeta y las notas suben un punto (15 y 13 px).
- **Sin `fontSize` escritos a mano** (57): los textos usan variantes del tema (nuevas: `stat` para cifras y `quote` para el texto de las ideas), los iconos los tamaños de MUI (y dos nuevos para iconos de ilustración), y los gráficos `CHART_FONT_SIZE`, con los ejes a 12 px como mínimo (antes 10-11).
- **Botones con tres estados** (reposo, al pasar el ratón y al pulsar) desde el tema, y una variante `onImage` para los que van sobre una foto (portada, «← Categorías»).
- **Propuestas de la revisión de diseño:** Inicio en rejilla «bento» desde 900 px (el radar y las ideas, lado a lado); las tarjetas-enlace (Categorías, «Conectado con») responden al pasar el ratón o con el foco; más aire entre los bloques de las páginas de categoría y su entrada en texto normal, con un ancho de lectura.
- **Cabecera:** el menú pasa a 15 px (13 px al compactarse al bajar), sin la línea de acento de abajo. Las tarjetas enlazadas se levantan con un fundido de un segundo.
- **Dónde va cada estilo:** valores en el tema, el `sx` solo para colocar y `skin.css` para lo que el CSS hace mejor (`design.md`, apartado 1.1).
- **Esquinas rectas en toda la app**, botones sin sombra y sin mayúsculas (salvo el que envía un formulario, como «Añadir»), desde el tema: se quitan 37 `textTransform` y 25 radios escritos a mano.
- **Accesibilidad:** el acento como texto (enlaces, botones de contorno, «Guardado») pasa al tono 700, que llega a 5,9:1 sobre el fondo (antes 4,1:1); anillo de foco visible en todo lo que se pulsa; botones de icono de 44 px en pantallas táctiles, igual que los de idioma de la portada y «¿Necesitas ayuda ahora?», que además pasa a texto normal.

### Corregido (diseño)

- En tablet (600-899 px) la cabecera de escritorio no cabía y la campana de avisos quedaba fuera de la pantalla: hasta 900 px se usa el menú de móvil.
- Los pasos de la primera entrevista desbordaban en 375 px: en móvil, la etiqueta va debajo del número.
- «Imagen generada con IA» se leía a 2,3:1 sobre las cabeceras claras: va sobre una pastilla oscura. La frase del banner de vídeo pasa de peso fino a normal.

### Cambiado (rendimiento)

- **Cada pantalla, en su propio archivo** (plan de la portada, fase 1): solo la portada va en el JavaScript inicial; las demás se descargan al entrar. Pasa de 733 a 357 kB con gzip (el mapa de viajes y los gráficos ya iban aparte). Mientras llega una pantalla, la cabecera, las migas y el menú de «Mi perfil» se quedan y en el hueco sale `PageLoader`. Tras un despliegue, una pestaña abierta que pide un archivo que ya no existe recarga una vez sola, sin bucle.
- **El inglés se descarga solo al elegirlo** (fase 2): el JavaScript inicial pasa de 357 a 279 kB con gzip (el inglés, 78 kB aparte). Quien lo tiene guardado espera a su archivo antes de ver la página, sin un instante en español.
- **«Reducir movimiento» en toda la app** (fase 3): los dos temas de MUI siguen la preferencia del sistema (fundidos, despliegues, la onda de los botones), y las transiciones propias que faltaban (cabecera, menú de «Mi perfil», entrevista, mapa de viajes, vídeos) se quitan con ella (`NO_TRANSITION_IF_REDUCED`). Con la preferencia, la carga de pantalla dice «Cargando…», porque MUI para el giro y el arco quieto parecía un fallo. Un E2E recorre las pantallas principales con la preferencia y falla si algo se anima.
- **La campana, en una sola llamada:** el servidor calcula los avisos (`GET /api/agenda/notifications`, en la función de la agenda) y la campana deja de pedir siete listas al entrar en cualquier pantalla con sesión. Las fechas se cuentan con el día del navegador, como antes. Cuando una pantalla guarda algo que da avisos, la campana los vuelve a pedir sola.

### Añadido (documentación)

- Revisión de diseño (`docs/design-review.md`): auditoría en 375, 768 y 1280 px, sistema de color, comparativa de fuentes (Titillium Web y Jost) y plan; y el agente que la hace (`.claude/agents/design-reviewer.md`).
- Informe de animaciones v2, centrado en la portada (`docs/animations-v2.md`), y el plan de rendimiento y portada con Three.js (`docs/plans/portada-threejs.md`): Three.js solo en la portada y en diferido, con su presupuesto y sus fases.

### Corregido

- **Pareja y Salud guardan lo que se elige nada más entrar:** si se pulsaba antes de que llegaran las categorías, la página daba la categoría por desactivada y no guardaba la elección; ahora espera a saberlo. Y al guardar ya no se pinta un instante sin elección: en Pareja, eso volvía a montar el control de los años y perdía el foco del teclado.
- **Privacidad y datos ya no lista como compartida una experiencia retirada tras un reporte** (RF-43): el servidor la sigue marcando como compartida (para que no se pueda volver a compartir), y la sección solo miraba eso. Además, mientras cargaba decía «No tienes ninguna experiencia compartida», y el E2E pasaba por eso sin comprobar nada.
- **Los errores salen siempre en el idioma de la app** (RNF-10): varias pantallas (entrevista, perfil, privacidad, registro y contraseña, administración de categorías) enseñaban el texto del servidor, a veces en inglés. Ahora cada una traduce por el código del error (`apiErrorMessage`), con mensajes propios para el nombre repetido de una categoría y la contraseña incorrecta al borrar la cuenta. Una regla de ESLint impide volver a enseñar el texto del servidor.
- **Puntuar una categoría recién activada ya no falla a veces** («Only active categories can be scored»): se veía activa al momento, pero si la nota llegaba al servidor antes que la activación, la rechazaba. Ahora guardar espera a que termine la activación.

### Cambiado (tests)

- **44 tests de interfaz menos** (de 1250 a 1206): los que comprobaban colocación, estilos y colores (cabecera, entrevista, gráficos, bandas, calendario), textos de presentación, componentes triviales, cosas que ya no existen o lo que ya cubre otro test. Se quedan los de accesibilidad y los que vigilan fallos reales: contrastes del tema, capa CSS de MUI, `PageLoader` sin margen y «reducir movimiento». Cobertura de la lógica, igual.
- **E2E con `api/`: en móvil, solo los recorridos donde la pantalla cambia algo** (seis, marcados `@mobile`: registro, entrevista y panel, consentimiento, barra de guardar, menú de la cabecera y carrusel de ideas). Lo demás se prueba una vez, en escritorio. De 120 ejecuciones a 65.
- Los mismos límites en local que en GitHub: 60 s por test y 10 por espera (en local eran 30 y 5, y los recorridos largos fallaban a veces por lentitud). Sobra el `test.slow()` del de ADM-06.
- Fuera el E2E «Salud pide consentimiento»: lo cubren el de Salud (que la activa con su consentimiento) y un test unitario.

## [1.5.0] - 2026-12-23

Fase 2: páginas completas de las categorías, administración de categorías y de sus páginas, navegación, documentación de la API en local y herramientas de IA locales para el catálogo de ideas (agente revisor, servidor MCP y RAG). Cerrar sesión ya solo se puede desde la propia app.

### Corregido

- **Una idea guardada ya no pierde su fecha** (RF-47): «Me gusta» y, al momento, «En una semana» eran dos peticiones a la vez, y si la primera llegaba al servidor después, borraba la fecha. Ahora los cambios de una misma idea se envían de uno en uno.
- Si un administrador elimina una categoría justo cuando alguien carga las suyas, esa persona ya no ve un error: la lista sale sin la categoría eliminada.
- Pruebas con la API: el recorrido del calendario espera a que se guarde la fecha, y el de ADM-06 tiene más tiempo, por lo largo que es.
- Pruebas con la API en GitHub: el job tiene 30 minutos (con 120 tests se cortaba en 20 al acabar), un reintento por test (sale como «flaky», no se oculta) y el informe con capturas se guarda también si se cancela.

### Añadido (ADM-06: la página de una categoría nueva)

- **Una categoría creada desde el panel puede tener su página:** el panel copia el prompt y abre ChatGPT, recorta la imagen a los dos tamaños, pide revisarla antes de publicar y deja elegir el icono. Al quitar la página, vuelve a «Próximamente».
- La página lleva la nota, las experiencias, la evolución, qué ayuda, la comunidad y, si se suben, el vídeo o imagen, la canción, y vídeos y podcasts.
- **Vídeos y podcasts, dentro de cada página** (ADM-04): el gestor pasa a la pestaña «Páginas», con la página ya elegida (en una categoría nueva, también antes de publicar su página); desaparece la pestaña «Vídeos y podcasts» y su filtro. Al eliminar una categoría se borran también sus vídeos.
- **Recuperar una categoría retirada** (ADM-02): vuelve, sin activar, con el historial de cada persona. En el panel, las retiradas van en un apartado plegado.
- **Eliminar una categoría creada desde el panel** (ADM-02), solo si nadie más la usa. Si la usa alguien, el panel dice cuántas personas y solo se puede retirar.
- **Antes de desplegar:** ejecutar las migraciones `0061_pagina_categoria_nueva.sql`, `0062_eliminar_categoria.sql` y `0063_eliminar_categoria_videos.sql`.

### Añadido (navegación)

- **Volver a Categorías desde una categoría**: un enlace «← Categorías» junto a la descripción, alineado a la derecha con las tarjetas, sobre una pastilla oscura translúcida que se lee con cualquier imagen, y «Ver todas las categorías» al final de la página.
- **La portada, también con sesión**: el menú de la cuenta tiene «Sobre MyLifeMirror», y la portada ofrece entonces «Ir a mi inicio» en vez de crear cuenta o entrar. El logo de la cabecera también lleva a la portada.

### Corregido (navegación)

- Las páginas se abrían a la altura de la anterior: ahora empiezan arriba. Con «atrás» se vuelve a donde se estaba, y cambiar de pestaña en Mi perfil no mueve la página.

### Añadido (IA: skill del catálogo, pasada del agente y RAG de ideas)

- **RAG local para proponer ideas** (DEV-02): `npm run rag:fetch` descarga el texto de las fuentes elegidas por el autor (`rag/sources.json`, con licencia y fecha; el texto queda fuera de Git) y `npm run agent:ideas -- --category <clave>` busca los fragmentos más relevantes (BM25 local, sin embeddings ni dependencias), pide a Claude ideas con su cita y descarta las que citan algo que no está en la fuente o no pasan el filtro. Simulado por defecto. Piloto: Deporte, con páginas de actividad física del Ministerio de Sanidad: 4 propuestas con cita verificada por 0,0016 USD.
- `AnthropicStructuredModel` admite un `maxTokens` propio (la app sigue con 2000; el RAG usa 4000, porque su respuesta es más larga).
- **Skill `catalogo-de-ideas`** para Claude Code (`.claude/skills/`): reglas editoriales del catálogo, dónde está cada cosa, cómo consultarlo (con el servidor MCP o los archivos), cómo auditarlo con el agente y cómo añadir una idea sin romper los tests de integridad.
- Primera pasada real del agente revisor por todo el catálogo (14 ejecuciones, 0,0089 USD): 3 hallazgos, anotados en el plan de IA (apartado 5.4) y corregidos (ver «Cambiado»).

### Cambiado (catálogo de ideas)

- Dos ideas corregidas tras la revisión del agente: `vidaSocial.4` en inglés ya no supone que la persona ha ido aplazando el mensaje ("that pending message"), e `inversiones.5` ya no remite a un profesional ("anótalas antes de decidir nada").
- **Deporte tiene nueve ideas nuevas** (`deporte.6` a `deporte.14`: escaleras, descansos activos, bajar una parada antes, caminar en compañía, sentadillas mientras te lavas los dientes, aparcar más lejos, caminar en el sitio durante la tele, estirar después y un vídeo corto de ejercicios), propuestas por el RAG desde las guías de Sanidad y de *Move Your Way* y revisadas por el autor, con sus situaciones de RF-42. Los tests piden ahora al menos cinco ideas por categoría, no exactamente cinco.
- RAG: ocho fuentes más (historias de *Move Your Way*, Departamento de Salud de EE. UU., dominio público) y `htmlToText` falla si falta una marca de recorte, en vez de meter la página entera.
- Cuatro ideas de Deporte pulidas tras una revisión con la skill del catálogo: `deporte.4` en español (concordancia: "al que sueles ir en coche"), y `deporte.1`, `deporte.3` y `deporte.5` en inglés (más naturales; la 5 dice ahora "nature", como el español).

### Añadido (IA: servidor MCP local)

- **Servidor MCP de solo lectura** (`scripts/mcp-server.mjs`, por stdio) para Claude Code y Claude Desktop: las categorías, las ideas curadas, el filtro de textos y las puntuaciones de la cuenta de prueba ficticia, con el mismo criterio que lo que se manda a la IA (sin categorías sensibles ni texto libre). Sin `.env`, base de datos ni gasto. Cómo conectarlo: README, "Usar el servidor MCP en local". Historia DEV-01.
- `@modelcontextprotocol/server` 2.6.0 como dependencia de desarrollo (solo depende de zod y de la API de OpenTelemetry).
- Plan de IA, fase 6: RAG local sobre fuentes externas para proponer ideas al catálogo, con cita verificada; ADR-05, apartado 7.1, ampliado.

### Añadido (IA: agente revisor del catálogo, local)

- **`npm run agent:catalog -- --category <clave>`**: un agente lee las ideas curadas de una categoría en español e inglés con dos herramientas de solo lectura, comprueba lo que duda con el filtro determinista y devuelve un informe validado con zod: incumplimientos de las reglas de contenido y traducciones que cambian la acción. No cambia nada; descarta los hallazgos sobre ideas que no ha leído. Simulado por defecto; con `--real` usa la API (tope de 8 iteraciones y 0,05 USD) y avisa antes. Cada paso, con tokens y coste, en la consola y en `test-results/agent-runs/`. Historia DEV-01.
- Bucle de agente propio (`src/devtools/agentLoop.ts`): herramientas descritas con zod, entradas validadas antes de ejecutarlas (un error vuelve al modelo como `is_error`) y caché de prompt en cada iteración.
- `src/devtools/` es solo para el ordenador del autor: una regla de ESLint impide importarlo desde `api/`, `ui/` y las capas de los módulos.
- `CatalogQueries` (recomendaciones): consultas de solo lectura sobre el catálogo, para el agente y el futuro servidor MCP local; `checkCuratedText` aplica el filtro a un texto suelto.

### Añadido (IA: coste en los logs y salida más estricta)

- **Cada llamada real a Claude deja una línea en el log** («Uso de IA»): tokens de entrada, de salida y de caché, modelo, para qué era (`writer`, `reviewer`, `suggester`) y coste estimado en USD. Nunca el id de la persona. El precio vive en un solo sitio (`ANTHROPIC_PRICES`), que usa también `npm run eval:ai`.
- **La respuesta del modelo se valida otra vez con zod**, con topes en los esquemas de salida (texto, motivos del revisor y sugerencias), y una respuesta cortada por `max_tokens` falla con su motivo. En los tres casos se ve el texto curado, como antes.
- ADR-05, apartado 7.1: excepción acotada para un agente y un servidor MCP **solo locales**, de solo lectura y sin datos de usuarios. Plan: `docs/plans/ia-agentes-mcp.md`.

### Añadido (documentación de la API, fase 2)

- **Swagger UI en local:** `npm run dev:local` sirve la documentación en http://localhost:5175/api-docs/, con el documento generado al momento (siempre al día). Se puede probar cada endpoint («Try it out») contra el Supabase de Docker, iniciando sesión ahí mismo. Sin función nueva y fuera del build; con la política de contenido de producción y sin ninguna petición externa.
- `swagger-ui-dist` como dependencia de desarrollo, con las estadísticas de Scarf (su dependencia) desactivadas (`scarfSettings`).
- ADR-03, apartado 3.4.1: cómo está hecha la API.

### Añadido (documentación de la API, fase 1)

- **`npm run docs:api`** genera `docs/api/openapi.json` (OpenAPI 3.1) desde los mismos esquemas zod que validan cada controlador: las plantillas (`sessionHandler`, `publicHandler`, `createRouter`) se describen solas, y cada operación lleva una línea de resumen. 60 rutas y 105 operaciones; no se sube a Git.
- Un test falla si un endpoint queda sin documentar (un controlador escrito a mano sin descripción) o si su ruta no coincide con su archivo.
- De paso: el trabajo soñado de Trabajo se valida con una lista cerrada (antes, `.refine`), y `register` y `assessments` declaran su 201.

### Seguridad

- **Cerrar sesión, solo desde la propia app:** `logout` pasa a la plantilla `publicHandler`, que comprueba el origen. Antes, otra web podía cerrarte la sesión con un formulario.
- `session` solo responde a GET (405 a lo demás).

### Añadido (RF-49: Trabajo, fase 2)

- **Crecer o cambiar:** la formación que paga la empresa (FUNDAE), tiempo para estudiar, acreditar tu experiencia, probar antes de saltar, emprender con ayuda, capitalizar el paro y alguien que te oriente, según tengas trabajo o no.
- Página completa: 12 ideas, frase, vídeo de una persona que cierra el portátil junto a un río y canción «One Step Closer» (Rafael Krux, dominio público), y 3 vídeos y 3 podcasts por idioma.
- **Antes de desplegar:** ejecutar la migración `0060_trabajo_videos.sql`.

### Añadido (RF-49: Trabajo, fase 1)

- **Tu situación:** con trabajo, autónomo/a, buscando, estudiando, cuidando o jubilado/a. Ordena los bloques y cambia su contenido según tengas trabajo o no.
- **Buscar trabajo** (o «¿Pensando en cambiar?»), **Equilibrio y desconexión** (o «Cuidarte en esta etapa») y **Tus derechos**, con el SEPE, la Inspección de Trabajo y la Seguridad Social.
- **¿Dónde te ves?** a 5, 10 y 20 años, con un consejo para cada dirección, y **Tu trabajo soñado**, con tres pasos pequeños para acercarte, cada uno en otra página.
- No es sensible: se guarda sin activar la categoría; nunca la empresa ni el sueldo. Privado, en la exportación y el borrado de datos; la política de privacidad lo explica.
- **Antes de desplegar:** ejecutar la migración `0059_trabajo.sql`.

### Añadido (RF-49: Salud, fase 2, y «Conectado con»)

- **Días sin:** un contador por cada hábito que quieres dejar, con lo que te ahorras. Una recaída resta su día, pero no vuelve a cero.
- **Respira** (el círculo de «Medita ahora», de 1 a 3 minutos), **La naturaleza es salud**, **Otras terapias, con evidencia** (sin pseudoterapias) y **Salud a tu manera**.
- Página completa: 12 ideas, frase, vídeo de una persona respirando hondo en un bosque y canción «Adding the Sun» (Kevin MacLeod, dominio público), y 3 vídeos y 3 podcasts por idioma.
- **Conectado con,** en todas las páginas: 2 o 3 páginas relacionadas, cada una con su motivo.
- **Antes de desplegar:** ejecutar las migraciones `0057_salud_dias_sin.sql` y `0058_salud_videos.sql`.

### Añadido (RF-49: Salud, fase 1)

- **Tus hábitos:** lo que ya haces bien y lo que te gustaría cambiar, de una lista y sin puntuación; para cada cosa que cambiar, cómo empezar, quién ayuda y enlaces oficiales.
- **Tu ritual para dormir:** pasos con su hora, con un ejemplo, consejos de sueño y cuándo consultar.
- **Lo básico** (OMS y Ministerio de Sanidad) y **Quién te puede ayudar**, con las líneas de ayuda.
- Solo se guarda con Salud activa (sensible, con consentimiento); privado, en la exportación y el borrado de datos; la política de privacidad lo explica.
- **Antes de desplegar:** ejecutar la migración `0056_salud.sql`.

### Cambiado (diseño de los botones de opciones)

- Los botones que eligen una respuesta (chips y grupos de botones) tienen fondo suave en vez de transparente y, marcados, van rellenos de acento. Las reglas de diseño, en `docs/design.md`.

### Añadido (RF-49: Tecnología, fase 2)

- **Tu móvil y tu ordenador:** que te sirva, que esté seguro (con el 017 de INCIBE) y que esté en orden.
- **Tu casa conectada** y **Robots y lo que viene**, con búsquedas en Maps de clubes de robótica y espacios maker.
- Página completa: 12 ideas para hoy, el fin de semana y las vacaciones, evolución, próximos planes y «¿Qué te ayuda?». Vídeo de unos niños con una mano robótica de cartón, sin canción, y 3 vídeos y 3 podcasts por idioma, más uno de robots bailando.
- **Antes de desplegar:** ejecutar la migración `0055_tecnologia_videos.sql`.

### Añadido (RF-49: Tecnología, fase 1: la IA)

- **La IA, para ti:** una pestaña por cada área de la vida, con usos, un prompt para copiar y lo que no conviene pedirle; en las delicadas, que una IA no es un profesional y las líneas de ayuda. Si tu perfil tiene profesión, primero «La IA en tu trabajo». Todo escrito por una persona: la página no llama a ninguna IA.
- **Lo que nunca le das a una IA** y **Cómo usa la IA MyLifeMirror.**
- En las demás páginas, una línea que lleva a su pestaña.

### Cambiado (RF-49: las preguntas de las páginas responden)

- Al responder «Tu situación» (Pareja), «Tu familia», «Cómo quieres ayudar» (Voluntariado) o «Tu punto de partida» (Deporte), la página dice qué ha cambiado y lleva al bloque, que se resalta un momento. Las ideas y planes que suben por la respuesta llevan «Para ti».

### Añadido (RF-49: Voluntariado, fase 2)

- **Tu huella:** 18 hábitos sostenibles en cinco áreas, cada uno «Ya lo hago» o «Quiero empezar», sin puntuación.
- **Tu casa y tu coche:** la letra del certificado energético y la etiqueta ambiental, cada una con su consejo y enlaces oficiales (IDAE, DGT).
- **Lo que te puede afectar:** la directiva europea de edificios, las zonas de bajas emisiones y la devolución de envases, revisado a mano en diciembre de 2026.
- Privado, en la exportación y el borrado de datos; la política de privacidad lo explica.
- **Antes de desplegar:** ejecutar la migración `0054_voluntariado_huella.sql`.

### Añadido (RF-49: Voluntariado, fase 1)

- **Cómo quieres ayudar:** las causas que te mueven y si prefieres ayudar con tiempo o con dinero, para ordenar la página. Privado, en la exportación y el borrado de datos; nunca a qué organizaciones perteneces. La política de privacidad lo explica.
- **Ideas para ayudar** (18, con búsqueda en Maps y filtros; en Navidad, «Estas fiestas»), dónde encontrar voluntariados (con Worldpackers), antes de ayudar, cómo elegir una ONG y cómo donar.
- Vídeo de una limpieza en un río, canción «Rain» y 3 vídeos y 3 podcasts por idioma.
- **Antes de desplegar:** ejecutar las migraciones `0052_voluntariado.sql` y `0053_voluntariado_videos.sql`.

### Añadido (RF-49: Familia, fase 2)

- **Fechas importantes:** cumpleaños, aniversarios, días para recordar a alguien o el de una mascota (solo día y mes). La campana avisa una semana antes y el mismo día, cada año. Privadas, en la exportación y el borrado de datos; la política de privacidad lo explica.
- Canción para todo el año y otra navideña del 1 de diciembre al 6 de enero.
- 3 vídeos y 3 podcasts por idioma.
- **Imagen según «Tu familia»:** una mesa vista desde arriba, solo manos y sin caras. Con hijos, con manos pequeñas y un juego de mesa; sin hijos pero con mascotas, con un perro; si no, solo adultos. Cambia en cuanto se responde. Generadas con IA por el autor, y la página lo dice.
- **Antes de desplegar:** ejecutar las migraciones `0050_familia_fechas.sql` y `0051_familia_videos.sql`.

### Añadido (RF-49: Familia, fase 1)

- **Tu familia:** si tienes hijos (y sus edades por tramos) y si hay mascotas en casa, para ordenar los planes y las ideas. Privado, en la exportación y el borrado de datos; nunca nombres ni fechas de nacimiento. La política de privacidad lo explica.
- **Planes en familia**, con filtros (con peques, entre adultos, en casa, fuera, a distancia), y **planes compartidos entre categorías**: la sala de escape de Aventura sale también en Vida social y en Familia, con la misma marca.
- Familias de muchas formas (con mediación, terapia familiar y el teléfono de ANAR), los momentos del año en familia y un bloque de mascotas.
- **Antes de desplegar:** ejecutar la migración `0049_familia.sql`.

### Añadido (RF-49: Formación, aprender a tocar)

- **Aprender a tocar:** 12 instrumentos y la voz, con lo que cuesta empezar, si se puede practicar en casa sin molestar y lo que hay que gastar. Filtros, «Apuntar como reto» (un tipo de reto nuevo: instrumento musical), clases cerca en Google Maps y consejos para empezar.
- **Antes de desplegar:** ejecutar la migración `0048_formacion_instrumentos.sql`.

### Añadido (RF-49: Pareja, fase 2)

- **Intimidad**, para todo el mundo: deseo, comunicación, consentimiento, salud sexual y dónde buscar sexología o un centro de salud sexual. Solo informa: no pregunta ni guarda nada.
- Vídeo de un pícnic al atardecer, canción y 3 vídeos y 3 podcasts por idioma (con pareja, sin pareja y después de una ruptura).
- Las recomendaciones de Pareja sirven también sin pareja.
- En «Tu situación», la etapa lleva a sus planes.
- **Antes de desplegar:** ejecutar la migración `0047_pareja_videos.sql`.

### Añadido (RF-49: Pareja, fase 1)

- **Tu situación:** sin pareja, con pareja o prefiero no decirlo y, con pareja, los años juntos. Solo se guarda con Pareja activa (con su consentimiento); privado, en la exportación y el borrado de datos; nunca el género de la pareja ni la orientación. La política de privacidad lo explica.
- Según la situación, la página enseña sus bloques y sus ideas: con pareja, planes para vuestra etapa, cuidar la relación y terapia de pareja (con el aviso de que, si hay violencia, no es el camino, y el 016); sin pareja, conocer gente (apps de citas, citas rápidas, viajes, aficiones) con una guía de seguridad, estar bien sin pareja y después de una ruptura.
- «Qué te ayuda» de Pareja: tres opciones nuevas que sirven también sin pareja, en lugar de dos que se solapaban.
- **Antes de desplegar:** ejecutar la migración `0046_pareja_situacion.sql`.

### Añadido (RF-49: el ocio en Vida social)

- **Tus aficiones:** 24 aficiones, de leer y los juegos de mesa al coro o el karaoke, con filtros. Cada una se marca con «Me gusta» o «Quiero probar» (privado, en la exportación y el borrado de datos; la política de privacidad lo explica) y busca un grupo cerca en Google Maps.
- La descripción de Vida social incluye las aficiones, y tres ideas y una opción de «Qué te ayuda» son de ocio.
- Inspiración: dos vídeos y un podcast de ocio en lugar de dos que ya encajaban en otras páginas (Aventura y Trabajo) y otro podcast.
- **Antes de desplegar:** ejecutar las migraciones `0044_vida_social_aficiones.sql` y `0045_vida_social_videos_ocio.sql`.

### Cambiado (categorías, 18 dic.)

- **Pareja pasa a ser sensible:** incluye la intimidad (tendrá su bloque en la página) y también a quien no tiene pareja. Pide consentimiento al activarla; quien la tenía activa la verá desactivada, con sus notas, hasta que la vuelva a activar.
- **Sexo se retira** como categoría aparte, y **entra Trabajo**: tu trabajo u ocupación principal, cómo te sientes en lo que haces cada día.
- La política de privacidad y los avisos de la IA lo reflejan.
- **Antes de desplegar:** ejecutar la migración `0043_pareja_trabajo_sin_sexo.sql`. **Borra todo lo de cada usuario en Sexo** (notas, recomendaciones y experiencias): versión MAJOR.

### Añadido (RF-49: Aventura, la página completa)

- Aventura tiene los bloques comunes, con sus 12 ideas, su frase, su canción y su vídeo, y tres vídeos y tres podcasts por idioma, además del mapa de viajes, los retos superados y un bloque nuevo:
  - **Experiencias para probar:** 36 actividades, del paseo en globo al paracaidismo, en un masonry con filtros. Cada una abre una ventana con qué necesitas, qué mirar antes de reservar y una búsqueda en Google Maps. «Quiero probarlo» las guarda (privado, en la exportación y el borrado de datos; la política de privacidad lo explica) y «Lo he hecho» las apunta en Retos superados.
- **Antes de desplegar:** ejecutar la migración `0042_aventura.sql`.

### Añadido (RF-49: Deporte, la página completa)

- Deporte tiene los bloques comunes, con sus 12 ideas, su frase, y tres vídeos y tres podcasts por idioma (con testimonios de gente que empezó tarde), además de sus hitos y un bloque nuevo:
  - **Encuentra tu deporte:** tu punto de partida (si haces deporte, cuántos días, en grupo o por tu cuenta y qué buscas) y 35 deportes ordenados por tus respuestas y tu edad, sin quitar ninguno, con filtros y deporte adaptado. Son preferencias, nunca datos de salud; privado, en la exportación y el borrado de datos. La política de privacidad lo explica.
- **Antes de desplegar:** ejecutar la migración `0041_deporte.sql`.

### Añadido (RF-49: Formación, la página completa)

- Formación tiene los bloques comunes, con sus 12 ideas, su imagen y su frase, y tres vídeos y tres podcasts por idioma, y tres propios:
  - **Tus retos de aprendizaje:** idiomas, cursos, carreras, FP, oposiciones, certificados, carnés y libros, con fecha límite y estado; lo conseguido queda como logro. Privado, en la exportación y el borrado de datos. La política de privacidad lo explica.
  - **Ideas para formarte:** según la profesión del perfil y para cualquiera; cada una se apunta como reto.
  - **Caminos para formarte:** de la carrera y las vías para mayores de 25, 40 y 45 a las becas.
- **Antes de desplegar:** ejecutar la migración `0040_formacion.sql`.

### Añadido (RF-49: Finanzas, la página completa)

- Finanzas tiene los bloques comunes, con sus 12 ideas, su imagen y su frase, y tres vídeos y tres podcasts por idioma, y tres propios:
  - **Tu dinero:** ingresos, gastos, lo que tienes, lo que debes y objetivos de ahorro, con el resumen de cada mes y el patrimonio neto. Solo nombres y cantidades, privado, en la exportación y el borrado de datos. La política de privacidad lo explica.
  - **Calculadora:** «Si invierto» y «Si dejo de pagar», con rendimientos de referencia y su aviso.
  - **Inversiones: qué ofrece el mercado:** de los depósitos a las criptomonedas, con riesgo, liquidez y coste. "Para explorar" tiene ahora una introducción por página.
- **Antes de desplegar:** ejecutar la migración `0039_finanzas.sql`.

### Añadido (RF-49: Espiritualidad, la página completa)

- Espiritualidad tiene los mismos bloques que Vida social, con sus 12 ideas, su imagen y su frase, su canción, tres vídeos y tres podcasts por idioma, y tres bloques propios:
  - **Medita ahora:** 3, 5, 10 o 20 minutos, con música o en silencio, con una campana al empezar y al terminar.
  - **Tus momentos de calma:** lo que sienta bien, cada cuánto, y "Hecho hoy". Sin recordatorios ni rachas.
  - **Para explorar:** qué son la meditación, el yoga, el kundalini, los templos budistas, los retiros, el reiki y las constelaciones familiares, con sus avisos.
- "Tus sitios y planes favoritos" es ahora de cada página. En una categoría sensible solo se guarda con ella activa (con consentimiento); lo comprueba el servidor. La política de privacidad lo explica y la exportación dice de qué categoría es cada uno.
- Nunca suenan dos audios a la vez en la misma página.
- **Antes de desplegar:** ejecutar la migración `0038_espiritualidad.sql`.

### Añadido (RF-49: Vida social, la página completa)

- La página de Vida social enseña la evolución de la categoría, una idea para hoy, el fin de semana o las vacaciones (con las que le cuestan a la persona, fuera) que se puede apuntar en el calendario, los próximos planes y lo que ayuda o lo pone difícil. Es el modelo para las demás categorías (`completePages.ts`).
- **Contactos:** cada cuánto apetece verse, "Hemos quedado" (con deshacer) y "Poner fecha", que crea el plan en el calendario. Si se acerca el tiempo elegido y no hay plan, lo recuerda la campana.
- **Sitios y planes favoritos**, dentro de "Lo que te ayuda y lo que te cuesta". Como los contactos, privados, fuera de la IA, y en la exportación y el borrado de datos. La política de privacidad lo explica.
- **Una canción** en el centro de la imagen de cabecera, que suena al pulsarla, con la misma barra de la portada. Cada persona puede poner un archivo suyo, que se queda en su navegador.
- **Administración → Páginas (ADM-05):** cambiar el vídeo por otro o por una imagen, su frase y la canción de cada página de categoría. Los archivos van a Supabase Storage.
- Un vídeo corto a todo lo ancho, sin sonido, que se reproduce al llegar a él, con botón de pausa. Y, en todas las páginas de categoría, "Volver arriba" abajo a la derecha.
- **Antes de desplegar:** ejecutar las migraciones `0036_favorites.sql` y `0037_landing_content.sql`.

### Cambiado (desarrollo en local)

- `npm run dev:local` crea, si faltan, una cuenta de prueba con datos y otra de administración, y enseña cómo entrar.

### Añadido (RF-49: páginas de todas las categorías)

- Finanzas, Vida social, Pareja, Sexo, Familia, Salud, Tecnología y Formación tienen página propia, con la plantilla común. Cada una con su imagen de cabecera, generada con IA y revisada a mano (sin logotipos ni texto).

### Añadido (RF-49 / ADM-04: podcasts)

- Las páginas de categoría tienen un bloque de **Podcasts**, debajo de los vídeos, con su duración. Se gestionan en la misma pestaña del panel, eligiendo el tipo.
- Vida social estrena tres vídeos y tres podcasts en cada idioma: amistad, trabajo, comunidad y todas las edades.
- **Antes de desplegar:** ejecutar la migración `0035_podcasts.sql`.

### Corregido (RF-49)

- "De la comunidad" tampoco sale en las categorías excluidas de la IA (Pareja), donde no se puede compartir.
- "De la comunidad" ya no aparece un instante en una categoría sensible mientras cargan los datos de la persona.

## [1.4.3] - 2026-12-01

Mantenimiento tras la corrección del TFM: dependencias al día y sin avisos de seguridad, tests que ya no dependen de la fecha y la cuenta de prueba sin rol de administración. Sin migraciones ni variables nuevas.

### Cambiado (TFM-01: cuenta de prueba)

- Terminada la evaluación del TFM, la cuenta de prueba vuelve a ser una cuenta normal: `npm run demo:reset` ya no le da el rol de administración. El rol de la cuenta ya creada en producción se le quita desde el panel.

### Cambiado (dependencias)

- Las 18 actualizaciones menores de Dependabot (PR #72): MUI, Supabase, TanStack Query, React, Zod, Vite, Vitest, ESLint y Playwright, entre otras.
- `zod` 4.6.7 y `undici` 7.30.2: `npm audit` pasa de 14 avisos (2 altos) a ninguno, y deja de llegar el correo semanal "Seguridad / Dependencias".
- Playwright 1.65.1, con Chromium 159: sustituye al Chromium 156 desactualizado y sin sandbox del aviso del 3 nov. Solo se usa en los tests.

### Corregido (seguridad)

- `react-router` 7.18.7 y `cross-spawn` 7.1.2, por avisos publicados el 1 dic. que bloqueaban el merge a `main`. En la práctica no afectaban: los de `react-router` son de renderizado en servidor (la app es una SPA) y el de `cross-spawn` es de Windows y solo de desarrollo.

### Corregido (tests)

- El test de Inicio "un usuario con puntuaciones…" fallaba al pasar las semanas: con su fecha fija salía también el recordatorio (UX-10), con un segundo enlace "Actualizar mis respuestas". Ahora usa una fecha relativa a hoy.
- El E2E de agenda fallaba a final de mes: la idea guardada "para dentro de una semana" caía en el mes siguiente y el calendario abre en el actual. Ahora va a ese mes cuando hace falta.

### Cambiado (documentación de la entrega)

- README: enlaces públicos a la presentación y al vídeo.
- Plan de V&V: la revisión de código del Ciclo 2 se hizo con CodeRabbit.

## [1.4.2] - 2026-10-19

Últimos ajustes para la entrega: cuenta de prueba con rol de administración, burbujas de la entrevista a todo el ancho en móvil y documentación más ligera. **Sin migraciones ni variables nuevas en Vercel.** Tras desplegar: poner en `DEMO_USER_PASSWORD` (`.env`) una contraseña nueva que cumpla la política y ejecutar `npm run demo:reset -- --yes`.

### Cambiado (documentación)

- Los documentos de `docs/` ya no llevan historial de cambios (unas 840 líneas menos), para aligerar la lectura del TFM. Lo que cambió sigue en Git; los historiales completos, en la etiqueta `v1.4.1`. Antes de retirarlos, las lecciones y los resultados que solo estaban ahí pasaron al cuerpo de su documento (la evaluación de la IA del 13 oct., el fallo de los imports en Vercel, el del enlace de recuperar la contraseña, la caché sin caducidad, entre otros). Guion de la demo y presentación puestos al día.

### Cambiado (TFM-01: cuenta de prueba)

- La cuenta de prueba tiene rol de administración, para que quien evalúa vea también el panel. Su contraseña ya no se publica en el README (se entrega en privado) y debe cumplir la política de contraseñas: `npm run demo:reset` se niega con una débil. **Antes de restaurarla en producción**, poner en `DEMO_USER_PASSWORD` (`.env`) una contraseña nueva que cumpla la política.

### Corregido (entrevista en móvil)

- En móvil, el avatar va encima de su burbuja en lugar de al lado: la pregunta ocupa el 90 % del ancho y la respuesta, el 100 %. Antes quedaban demasiado estrechas.

## [1.4.1] - 2026-10-18

Revisión de calidad tras la entrega de la v1.4.0: estabilidad visual al cargar (Lighthouse), caché de los archivos estáticos, cobertura por niveles y un aviso en lugar de una pantalla en blanco. **Sin migraciones ni variables nuevas en Vercel.** El cambio de `vercel.json` (caché de `/assets/`) se aplica solo al desplegar.

### Corregido (UX-14: aviso ante errores)

- Si una pantalla falla al mostrarse, se ve "Algo ha fallado", con "Recargar" e "Ir al inicio", en lugar de una pantalla en blanco. El error queda en la consola del navegador; no se envía a ningún servicio.

### Cambiado (calidad)

- Cobertura por niveles (100/80/0): las funciones de contraseñas, sesión, consentimiento, exportar y borrar datos, administración, filtros de la IA y de lo que se comparte y líneas de ayuda deben tener el 100 % de líneas y funciones cubiertas (`vite.config.ts`, vigilado por el `pre-push`). Seis tests nuevos para lo que faltaba; entre otros, que un fallo inesperado al renovar la sesión no se disfraza de "sesión no válida" y que un fallo al borrar la cuenta no borra nada a medias.
- Los E2E guardan una captura del momento de cada fallo, junto a la traza.

### Cambiado (rendimiento)

- Al cargar una pantalla con sesión, la página entera ya no salta 64 px: el indicador de carga (`PageLoader`, compartido) separa con relleno en lugar de margen, que colapsaba hasta el `body`. En las páginas de categoría era un CLS de 1,0 en Lighthouse; ahora queda por debajo de 0,1 en todas las pantallas.
- El pie "¿Necesitas ayuda ahora?" se queda al fondo de la pantalla en lugar de saltar cada vez que llegan datos.
- Los archivos de `/assets/` (con hash en el nombre) se sirven con caché de un año (`immutable`); antes el navegador los volvía a pedir en cada visita.

## [1.4.0] - 2026-10-18

La versión de la entrega del TFM: páginas de categoría (Aventura con viajes y hitos, Deporte, Espiritualidad y Voluntariado), calendario y eventos, ideas para cuando todo va bien, "Guardar todo", Resultados en barras, vídeos de inspiración gestionados desde el panel, presentación en audio en la portada, sesión que se renueva sola y reorganización de categorías (Finanzas, Formación, Voluntariado). **Migraciones 0022 a 0034** (todas ya ejecutadas en producción). Sin variables nuevas en Vercel; la política de contenido de `vercel.json` admite ahora las miniaturas y el reproductor de YouTube sin cookies.

### Corregido (perfil)

- Un navegador que detecta la zona horaria "UTC" no podía guardar el perfil (400): el servidor solo aceptaba las zonas de `Intl.supportedValuesOf`, que en Node deja fuera alias como "UTC". Ahora acepta cualquier zona que reconozca `Intl`. Lo destapó el E2E con `api/` de la PR a `main`, cuando el Chrome de GitHub Actions empezó a detectar "UTC".

### Cambiado (política de privacidad)

- Nueva sección sobre los vídeos de YouTube (miniaturas al abrir la página, reproductor sin cookies solo al pulsar, sin datos de la app). Salud figura ya entre las categorías especialmente protegidas. Sin cambio de versión de la política: no se vuelve a pedir el consentimiento.

### Cambiado (categorías)

- **Economía pasa a llamarse Finanzas** e incluye la inversión; **Inversiones se retira** (deja de ofrecerse y se desactiva; sus puntuaciones se conservan en el historial).
- **Formación**, categoría nueva (estudios, cursos, idiomas): la antigua Idiomas, creada desde el panel, pasa a ser esta y conserva sus puntuaciones.
- **Voluntariado**, categoría nueva, con su página e imagen.
- Cada una con sus ideas, opciones de "¿Qué te ayuda?", ejemplos e icono. Siguen siendo 12 categorías activas. **Migración 0034.**

### Añadido (presentación en audio)

- **Portada:** "Escuchar la presentación", un audio de unos 50 segundos que explica la app, en español o inglés según la interfaz. Voz generada con IA (ElevenLabs) a partir de un texto fijo, sin datos de nadie; no suena sola, el archivo solo se descarga al pulsar, tiene una barra para ver por dónde va e ir adelante o atrás, y su transcripción. Lo dice: "Voz generada con IA (ElevenLabs)".
- **Portada:** título, descripción, audio y, después, los botones de crear cuenta e iniciar sesión (quien ya tiene cuenta entra desde la primera vista). Antes de pulsar, solo el botón de reproducir (icono y texto, un solo botón); la barra, el tiempo y el aviso de voz generada con IA aparecen al empezar, con una animación de un segundo, y un botón los recoge y vuelve al principio. "Cómo funciona", en una tarjeta más pequeña que en escritorio se desliza del centro a la izquierda al llegar a ella.

### Cambiado (ajustes finales)

- **Vídeos por idioma, desde administración (ADM-04, primera parte):** pestaña **"Vídeos"** en el panel para añadir, editar y borrar los de "Para inspirarte" por categoría e idioma, con el enlace de YouTube (se guarda solo el identificador, validado); la tabla se filtra por categoría y se pagina. La página enseña los del idioma de la interfaz y, si no hay ninguno, los de otro, cada uno con el icono de YouTube. Los vídeos pasan del código a la base de datos, con los seis de ejemplo. **Migración 0033.**
- **Aventura, Deporte y Espiritualidad** con su imagen de cabecera (generadas con IA por el autor; la página lo dice). La de Deporte, regenerada sin logotipos (los dos de Nike que quedaban, tapados con el color de la prenda); como los colores del coche aún recuerdan a una escudería, lleva al pie un breve disclaimer.
- **Página de Espiritualidad:** como las demás, sin hitos y, al ser una categoría sensible, sin "De la comunidad" (sus experiencias no se comparten).
- **Vídeos en la página:** como mucho tres, los más recientes.
- **Panel:** si la última página de una tabla se queda sin filas, vuelve a la anterior; al pulsar "Editar" en un vídeo, la página sube al formulario y pone el cursor en el título.
- **Inicio, primera vez:** el botón "Empezar mi entrevista" lleva el color de acento.
- **Landings de categoría:** título más grande y justo encima de las tarjetas, tarjetas de nota y experiencias en gris suave y más bajas, y menos espacio entre bloques. "Tus experiencias" enseña las dos más recientes y "Ver todas" despliega el resto en la misma tarjeta.
- **Panel de administración:** pestañas con el mismo estilo que las de la ventana de ideas; todas las tablas y bloques con el mismo estilo (fondo blanco, cabecera gris azulada en negrita, títulos en negrita). Al añadir una categoría, se avisa de que su página saldrá como "Próximamente"; nombre (más estrecho) y descripción de cada idioma en una fila; los iconos de acciones, centrados en todas las tablas. "Retirar" y las acciones de los vídeos, con iconos.
- **Completar el perfil:** aviso en la campana mientras el perfil no tenga avatar, profesión ni aficiones, y una frase en el registro que lo anuncia.
- **Entrevista, paso 1:** más aire entre la explicación y los pasos.

### Corregido (SEC-05: sesión renovada)

- **La sesión ya no se corta a la hora.** Se renueva sola con un token de renovación guardado en una cookie httpOnly (solo para `/api`); la contraseña se pide tras **dos días sin usar la app**. Una cuenta suspendida no se renueva. Antes, pasada la hora, guardar fallaba con un "No autenticado" sin traducir.
- Si aun así la sesión caduca, la app avisa ("Tu sesión ha caducado") y lleva a entrar.

### Añadido (categoría Tecnología)

- **Tecnología**, categoría nueva del catálogo: la relación con la tecnología (pantallas, desconexión, aprender herramientas). No sensible. Con cinco ideas curadas, seis opciones de "¿Qué te ayuda?", ejemplos para la entrevista y su icono. **Migración 0032.**

### Añadido (RF-49: hitos y página de Deporte)

- **Hitos** en las páginas de categoría: un título corto, un año y el mes si se recuerda. En Aventura, "Retos superados" (después de los viajes); y una **página nueva de Deporte**, con "Carreras, competiciones y marcas". Son privados, no cambian la nota y no van a la IA; se exportan y se borran con la cuenta. **Migración 0031.**
- **Páginas de categoría con cabecera:** una imagen a todo lo ancho detrás del título (con un velo de la paleta para que se lea), y las tarjetas de la nota y las experiencias montadas sobre su parte baja. Por ahora, una imagen de la portada en todas, hasta tener las de cada categoría.
- **"Para inspirarte"** en las páginas de Aventura y Deporte: tres vídeos elegidos por el autor (de ejemplo, charlas de TED), en tres columnas. Solo se carga la miniatura; el reproductor, de YouTube sin cookies, al pulsar. La política de contenido admite solo `i.ytimg.com` (imágenes) y `www.youtube-nocookie.com` (reproductor).
- **"De la comunidad"** en las mismas páginas: hasta tres experiencias que comparten otras personas en esa categoría (RF-43), con su aviso y la opción de reportar.
- **Categorías:** cada tarjeta lleva el icono de su categoría, del color de la flecha. Las páginas de categoría, sin migas de pan (son landings) y con la imagen más alta.
- **Landings de categoría:** la cabecera de la app va transparente encima de la imagen, que empieza en el borde superior y es más alta; al bajar, la cabecera recupera su fondo.
- **Entrevista:** el avatar que hace las preguntas es ahora un robot amable con cara humana, generado en local con el mismo modelo y estilo que los avatares de RF-26 y elegido por el autor.
- **Cabecera:** Inicio, Categorías o Entrevista se marcan como página actual, con el mismo fondo que al pasar el ratón (también dentro de una categoría).

### Cambiado (UX-13: resultados en barras)

- **Resultados** pasa de tarjetas a un **gráfico de barras horizontales** (ECharts), en la misma escala de 0 a 10 y del color de los gráficos (algo transparente, más suave; entero al pasar por encima), con el número al final de cada barra. El tooltip (por fila) dice la banda y la fecha, y "Ver datos" abre la tabla. Debajo, las categorías sin puntuar y "Ideas para ti", con el botón de la idea junto a cada categoría.

### Añadido (UX-12: guardar todo)

- En la entrevista, una **barra fija** bajo la cabecera con los accesos a cada categoría y **"Guardar todo (N)"**: guarda de una vez todas las notas cambiadas, en una sola petición (todas o ninguna). El "Guardar" de cada categoría se queda. Al bajar, la barra pasa a una **versión compacta** pegada a la cabecera, a todo lo ancho. Si el guardado deja varios avisos (ideas nuevas, notas altas, todo en verde), **un solo resumen** los enumera todos y enlaza a Inicio, en lugar de abrir varias ventanas o quedarse con uno; si falla, lo dice junto al botón y las notas se conservan.

### Añadido (RF-50: cuando todo va bien)

- Si todas las categorías activas (al menos tres) están puntuadas con 8 o más, Inicio enseña **"Todo va bien"**: no hace falta mejorar nada, y propone ideas para disfrutar de un catálogo curado de ocho (un rato para ti, un capricho como un masaje, una escapada, incluso un descanso de la propia app), con "Otra idea" y el aviso de siempre. Sin IA y sin datos nuevos.
- En la entrevista, al guardar la nota que deja todas las categorías en verde, un aviso de unos segundos lo dice y enlaza a esas ideas en Inicio (solo al llegar, no cada vez que se guarda otra nota alta).

### Añadido (RF-49: páginas de categoría y viajes)

- **"Categorías" en la cabecera:** todas las categorías del catálogo en tarjetas; por ahora solo Aventura tiene página, el resto sale como "Próximamente".
- **Página de Aventura:** descripción, tu última nota, tus experiencias del diario y **Tus viajes**: un mapa a todo lo ancho (Leaflet) con los países visitados pintados, zoom con la rueda del ratón, y debajo el formulario y la lista. Un viaje es un país de una lista con búsqueda (o pulsado en el mapa) y un año, con el mes opcional; sin texto libre. Puede ser de cualquier año o un plan. No cambia ninguna nota y no va a la IA. **Migraciones 0029 y 0030.**
- El mapa no usa recursos externos: las formas de los países (Natural Earth) van dentro de la app y la política de contenido no cambia.

### Cambiado (séptima ronda de ajustes)

- **Ventana de ideas:** las comillas de apertura van junto a la primera línea del texto en todas las pestañas (en "Con IA" quedaban lejos).
- **Inicio:** "Actualizar mis respuestas" en el color de acento (en negro azulado no se distinguía de la cabecera) y "Calendario" con borde.

- **Portada:** el selector de idioma y el aviso "Imagen generada con IA" se quedan fijos al bajar; el aviso sale una sola vez, no en cada imagen.
- **Mapa de viajes:** más bajo y con más aire alrededor; la rueda sola desplaza la página y avisa de cómo hacer zoom (Ctrl/⌘ + rueda o pellizcando); en móvil se mueve con dos dedos. Zoom limitado: como mucho, el mundo entero; como poco, un país mediano.
- **Ventana de ideas:** "Personalizada con IA" arriba a la derecha, "Idea 1 de 5" delante de las flechas y las comillas de cierre justo detrás del texto.
- **Mi perfil:** el menú empieza a la altura del contenido, no de las migas.
- **Entrevista:** la pregunta de Aventura enlaza a su página.

### Cambiado (sexta ronda de ajustes)

- **Paleta nueva, "Black Mirror"** (Midnight Black, Anti-Flash White, Loblolly, Country Blue y Rich Black): la cabecera y los botones principales en Rich Black, el fondo en Anti-Flash White y el acento en Country Blue (oscurecido donde lleva texto blanco, para el contraste AA). Un test comprueba los contrastes.
- **Aventura:** el mapa a todo lo ancho de la página, entre dos líneas finas; la nota, solo el número en grande junto a su título; la flecha de la tarjeta con el color de acento.
- **Ventana de ideas:** comillas de cierre, menos interlineado, título más abajo y en negrita, pestañas sin negrita, "Personalizada con IA" a la derecha y "Reportar" fuera de la cita, con una explicación de lo que hace.
- **Mi perfil:** migas de pan a la altura del contenido, más aire sobre el botón del menú y títulos de bloque en negrita.

### Añadido (quinta ronda de ajustes)

- **"Así te ve la IA"** en Mi perfil: qué datos del perfil recibiría la IA para adaptar las ideas (al momento, según se rellena) y cuáles nunca, si la función está activada y el enlace para cambiarlo.
- **Saludo con el nombre** en Inicio ("Bienvenida, Ana"; en femenino o masculino solo si se indicó el género, y si no, "Te damos la bienvenida").

### Cambiado (quinta ronda de ajustes)

- **Color de acento:** un verde azulado (el de los gráficos, oscurecido para que el texto blanco tenga contraste AA) en los botones de acción, los países visitados del mapa y una línea fina bajo la cabecera. Los colores con significado (bandas de puntuación, ideas, error, éxito) siguen reservados para lo suyo; la nota de la página de Aventura lleva el color y el texto de su banda.
- **Secciones sin esquinas redondeadas** y bordes más suaves en toda la app; el contenido de Mi perfil, en blanco y más separado del menú; Privacidad y datos a la izquierda; títulos de página en negrita.
- **Calendario** sin el botón "Hoy".
- **Viajes:** se descargan (mapa y datos) desde Categorías antes de entrar en Aventura, y mientras llegan se reserva su sitio: sin saltos.

### Corregido (quinta ronda de ajustes)

- La cabecera parpadeaba sin parar al bajar 1 o 2 px desde arriba: al compactarse cambiaba la altura de la página y el desplazamiento volvía a quedar por debajo del umbral. Ahora es fija y su hueco tiene altura constante.

### Añadido (UX-11: cabecera y avisos)

- **Campana de avisos** en la cabecera: reúne los avisos que ya daba Inicio (revisar la nota tras un evento, ideas con fecha que ha llegado, categorías sin revisar), con el número de los nuevos. Solo dentro de la app.
- **Cabecera reorganizada:** Inicio, Categorías y Entrevista; el avatar y el nombre abren un menú con Mi perfil, Administración y Cerrar sesión; idioma como "ES | EN"; resaltado a toda la altura, sin esquinas redondeadas.
- Botón flotante **"Volver arriba"** en la entrevista, con un fundido.

### Cambiado

- **Ventana de ideas:** pestañas de verdad (subrayado y fondo suave de la marca), la idea como una cita (comillas, letra con serifa, azul marino), la misma letra en "De otras personas" y una X para cerrar arriba a la derecha.
- **Mi perfil:** el formulario a la izquierda, con aficiones y avatares a todo lo ancho; el zoom del avatar tarda 1 segundo.
- **Migas de pan** dentro del contenedor de cada página.
- **Inicio:** botones con color e icono.
- **Entrevista:** accesos a cada categoría también en escritorio (la pregunta aparece con un fundido) y menos espacio entre módulos.
- Calendario: hoy en naranja y sin borde, los días con algo anotado en azul marino y el día elegido con un contorno; antes el azul tapaba el naranja.

### Añadido (RF-46, RF-47 y RF-48: perfil, fecha para una idea y calendario)

- **Profesión y aficiones en "Mi perfil" (RF-46):** opcionales y de listas cerradas, nunca texto libre. Con las ideas con IA activadas, se usan para adaptar la redacción; nunca en categorías sensibles. Al cambiarlas, las ideas ya personalizadas se rehacen. **Migración 0025.**
- **Una fecha orientativa para una idea guardada (RF-47):** al pulsar "Me gusta" la app pregunta "¿Cuándo te apetece probarla?" (en una semana, en un mes, otra fecha o sin fecha). En Inicio, las ideas guardadas salen por fecha. Sin avisos fuera de la app. **Migración 0026** (después de la 0024).
- **Eventos propios y calendario (RF-48):** pantalla "Calendario" en Mi perfil, con la vista de un mes, los días con eventos o ideas con fecha marcados y un formulario para añadir eventos (título, día y, si se quiere, varias categorías). En Inicio, "Próximamente" y, desde el día de un evento con categorías, una invitación a revisar la nota (la puntuación nunca cambia sola; el formulario lo explica). **Migraciones 0027 y 0028.**
- Eventos y fechas entran en la exportación de datos y se borran con la cuenta.
- `api/agenda/[action].ts` es la **duodécima función**: el plan Hobby no admite más.

### Corregido

- Dos peticiones simultáneas de una cuenta recién creada podían chocar al crearle sus categorías y una acababa en error: la escritura se repite cuando pasa.
- Un "Me gusta" pulsado nada más abrirse la ventana de ideas podía perderse en pantalla (lo pisaba la carga de las reacciones): los botones salen ya con las reacciones cargadas.

### Añadido (RF-19, guardar ideas)

- En la ventana de ideas, cada idea lleva **"Me gusta"** (la guarda y lo dice) y **"No me gusta"** (deja de salir en esa categoría; se pueden recuperar). La ventana es más ancha, con la misma altura en todas las pestañas, y pestañas y flechas con aspecto de botón; explica cuántas ideas no se ven y por qué.
- En Inicio, **"Tus ideas guardadas"**, con "Hecha" y "Quitar".
- Las reacciones entran en la exportación de datos y se borran con la cuenta. **Migración 0024** (`idea_reactions`): ejecutarla antes de desplegar.

### Cambiado

- **Requisitos de la contraseña plegados:** en el registro y el cambio de contraseña se ven al pulsar un botón de información, con marcas pequeñas; se abren solos si la contraseña no cumple al enviar.

### Añadido (categoría Salud)

- Nueva categoría **Salud**, sensible: pide consentimiento y queda fuera de la IA y de las experiencias compartidas. Con cinco ideas genéricas y nada clínicas, seis opciones de "¿Qué te ayuda?" y sus ejemplos. **Migración 0023**: ejecutarla antes de desplegar.

### Añadido (segunda prueba con una usuaria: UX-09 y UX-10)

- Un mensaje al guardar una puntuación de 8 o más, en un aviso que se cierra solo a los 5 segundos: reconoce el momento e invita a anotar o compartir qué está ayudando; con 9 o 10 en una categoría no sensible, felicita con sobriedad.
- "Cómo funciona" explica en un cuarto paso que se puede compartir de forma anónima lo que funciona. "Compartir de forma anónima" pasa a ser un botón.
- En Inicio, una invitación a volver a mirar las categorías que llevan más de un mes sin actualizarse.
- Los avatares del perfil crecen al señalarlos.

### Corregido (RF-43, compartir experiencias)

- Las categorías añadidas desde administración (como "Idiomas") no se podían compartir: no tienen clave de catálogo y la app las dejaba fuera sin avisar. Ahora cualquier categoría no sensible se puede compartir.

### Cambiado (textos)

- "Categorías" en toda la interfaz, en lugar de mezclarlo con "áreas".

### Cambiado (paleta de la app)

- La línea de los gráficos usa un verde azulado vivo propio, en lugar del color de marca.
- Cabecera de escritorio en tres grupos separados: páginas, cuenta (avatar, nombre y salir) e idioma.
- Colores nuevos en toda la app, a partir de cinco tonos elegidos por el autor (azul noche, gris azulado, gris muy claro, plata y casi negro), definidos en un solo sitio. Los colores con significado (puntuaciones, errores, avisos, ideas destacadas) no cambian.

### Añadido (UX-08, portada con imagen)

- La portada lleva de fondo una imagen generada con IA (una persona frente a su reflejo), con una capa oscura para que el título, la descripción y los botones se lean. Dos tamaños en WebP: el móvil descarga solo el suyo. La propia portada dice que la imagen está generada con IA.
- La primera vista de la portada ocupa toda la pantalla; al bajar, "Cómo funciona" sube sobre una segunda imagen de fondo que no se mueve. Con "reducir movimiento" activado, la página se desplaza de forma normal. El texto va en la parte baja, para que la imagen se vea.
- Al cerrar sesión se vuelve a la portada, no al formulario de inicio de sesión.
- En la portada, selector de idioma de texto ("ES | EN") y una flecha que baja a "Cómo funciona".
- Skill del proyecto para generar imágenes con el proceso de revisión (`.claude/skills/imagenes-con-ia/`).

### Añadido (RF-26, avatares; en curso)

- Catálogo de 12 avatares definido por descripciones de rasgos visibles, con un test que impide palabras de género, origen, religión, edad o valoración del aspecto.
- `scripts/avatars/generate_avatars.py` (herramienta offline, Python): Claude Haiku razona si cada descripción cae en algún estereotipo antes de generar, un modelo de imagen de HuggingFace (SDXL base) ejecutado en local genera las candidatas, y el autor publica solo las que revisa. Por qué en local y qué sesgo se encontró por el camino: ADR-05, apartado 4.1.1.
- El perfil admite un avatar del catálogo (solo los publicados; `null` lo quita). **Migración 0022** (`profiles.avatar_key`).
- Selector de avatar en "Mi perfil"; el elegido se ve en la cabecera y en la entrevista. Sin avatares publicados, la app no cambia.

### Corregido (perfil)

- Al guardar el perfil, la caché perdía la elección de IA del usuario (ideas personalizadas y sugerencias) hasta recargar: ahora conserva el perfil tal como lo devuelve el servidor.

### Corregido (RF-38, recuperar la contraseña)

- El enlace del correo de recuperación podía dejar a la persona en la portada, sin explicación, en vez de en "Elegir nueva contraseña". La portada reconoce ahora un enlace de recuperación (o el aviso de que está caducado) y lleva a su pantalla; y la dirección de vuelta se construye tolerando una barra final o espacios en `APP_URL`.

### Corregido (interfaz)

- Todos los campos de texto medían 33 px de alto en vez de 56, y la etiqueta quedaba descolocada sobre el borde cuando el campo estaba vacío. Un `* { box-sizing: border-box }` propio, sin capa CSS, ganaba desde la v1.2.0 al valor que Material UI necesita en sus campos. Se quita (ya lo aplica el `CssBaseline` de MUI dentro de su capa) y un E2E vigila la altura.
- Las pantallas públicas de cuenta (registro, inicio de sesión, recuperar y cambiar contraseña) pasan de 360 a 440 px de ancho en escritorio: el rastro de navegación cabe en una línea.

### Cambiado (dependencias)

- 17 actualizaciones menores y de parche (PR de Dependabot), entre ellas React 19.3, Vite 8.3 y zod 4.6.5.

## [1.3.0] - 2026-10-11

El modelo real de IA, la cuenta de prueba para la entrega del TFM y la primera revisión completa de seguridad. **Migraciones 0020 y 0021** (las dos ya ejecutadas en producción). Variables nuevas en Vercel: `AI_IDEAS_PROVIDER`, `ANTHROPIC_API_KEY` y `DEMO_USER_EMAIL`.

### Seguridad (primera revisión completa: [plan de seguridad](docs/security/01_Plan_Seguridad.md))

- **Contraseñas fuertes (SEC-01):** las nuevas necesitan de 12 a 72 caracteres, con minúscula, mayúscula, número y símbolo, sin secuencias (`1234`, `qwerty`), sin ser una palabra común aunque lleve sustituciones (`P4ssw0rd!2026`) y sin el nombre ni el email. Registro y cambio de contraseña enseñan los requisitos desde el principio y los van marcando; el inicio de sesión no da ninguna pista. Las cuentas que ya existen no cambian.
- El registro ya no dice "ya existe una cuenta con ese email": mensaje neutro.
- **Límite de intentos (SEC-02)** en inicio de sesión, registro y recuperación de contraseña, por IP y por cuenta, contado en la base de datos. **Migración 0021** (`attempt_counters` y su función): ejecutarla antes de desplegar. Sin ella el servidor deja pasar y lo anota.
- **Cabeceras de seguridad (SEC-03):** política de contenido (CSP), `nosniff`, protección contra marcos, `Referrer-Policy` y `Permissions-Policy` en todas las respuestas; la API, sin caché. `npm run smoke:prod` las comprueba.
- Las acciones que cambian datos rechazan las peticiones que vienen de otra web (403) y los cuerpos desmesurados (413); longitudes máximas en los campos de cuenta.
- Los controladores públicos comparten una plantilla (`publicHandler`); el cliente de Supabase del servidor ya no guarda sesión.
- **IA (SEC-04):** el prompt de "Sugerir opciones con IA" trata la experiencia como un dato y no sigue órdenes que contenga; la evaluación con el modelo incluye cinco intentos de inyección, los cinco resistidos.
- Toda lista de entrada tiene longitud máxima: junto con el tope de tamaño, deja sin efecto un fallo de zod sin corregir (CVE-2023-54404) que permitía agotar la memoria de una función con una lista enorme. Lo encontró Snyk, probado como segunda herramienta.
- **Dependencias:** corregidas 2 vulnerabilidades altas en paquetes de desarrollo. Dependabot (`.github/dependabot.yml`) y un workflow de seguridad (`npm audit` y CodeQL) en cada PR y cada lunes.
- `npm run backup:db`: copia de seguridad de la base de datos en un archivo local (el plan gratuito de Supabase no guarda copias).

### Añadido (TFM-01, cuenta de prueba para la entrega)

- `npm run demo:reset`: crea o restaura la cuenta de prueba (seis áreas, un año de historial, ideas abiertas, opciones, diario, IA activada) y una segunda cuenta que comparte experiencias con ella. Borra solo esas dos cuentas; contra la base real pide `-- --yes`, y con `-- --local` usa el Supabase local. Contenido en `demoAccount.json`.
- La cuenta de prueba no se puede eliminar desde la app si `DEMO_USER_EMAIL` está definida en el servidor: se explica que es de demostración.
- README con capturas, licencia (todos los derechos reservados) y qué probar con la cuenta.

### Corregido (herramientas)

- Los E2E con `api/` ya no muestran `MaxListenersExceededWarning`: no era una fuga (0 oyentes al terminar, medido), sino hasta 30 peticiones a la vez contra un límite por defecto de 10. Se sube el límite de ese canal a 100.

### Cambiado (documentación)

- La entrega del TFM pasa a "hacia el 20 de octubre, como máximo el 26" en los documentos vivos (antes figuraba el 31). AGENTS.md: "Tareas clave" al día.

### Añadido (RF-40b, el modelo real de IA)

- Las ideas personalizadas (RF-40) y las sugerencias desde el diario (RF-45) pueden funcionar con el modelo real: Claude Haiku 5.5 por la API de Anthropic, con salida estructurada. Se activa con `AI_IDEAS_PROVIDER=anthropic` y `ANTHROPIC_API_KEY` (solo en el servidor); sin clave queda apagado. En local y en los tests sigue el proveedor simulado: desarrollar no gasta crédito.
- Tope diario de usos de IA por usuario (`AI_DAILY_LIMIT`, 40 por defecto), contado en la base de datos. Superado, se ven las ideas originales. **Migración 0020** (`ai_usage` y su función): ejecutarla antes de activar el proveedor real.
- El revisor recibe también lo que el usuario marcó en "¿Qué te ayuda?", para no tomar por inventado lo que el usuario dijo.
- Evaluación con el modelo real (`npm run eval:ai`, solo a mano: gasta céntimos): 17 de 20 ideas llegan al usuario, el revisor para 23 de 23 borradores malos y las sugerencias no inventan ninguna clave (ADR-05, apartado 4.3.4).
- La política de privacidad explica el contador de uso.
- Mensajes claros cuando la IA no propone nada: "No hemos encontrado opciones nuevas" (ya están marcadas las que encajan o el texto no encaja con ninguna), tope diario agotado, o proveedor no disponible. Antes los tres casos daban el mismo texto. La ventana de ideas también avisa cuando enseña la idea original por el tope.

## [1.2.1] - 2026-10-07

Correcciones de la revisión de código del Ciclo 2 y una plantilla común para los controladores. Sin migraciones.

### Cambiado (código: controladores)

- Los controladores con sesión usan una plantilla común (`sessionHandler`): método, sesión, validación, caso de uso y una sola tabla de errores a estados HTTP, en lugar de la misma secuencia copiada en cada uno (unas 750 líneas menos). Sin cambios para el usuario. Los de administración del catálogo pasan además a no guardarse en cachés intermedias y a registrar los accesos denegados, como el resto de la administración (ADR-03, apartado 3.4).

### Corregido

- Marcar opciones de "¿Qué te ayuda?" y "¿Qué te lo pone difícil?" casi a la vez ya no hace que se pierda una: cada acción guarda solo su lista.
- Si tras guardar una puntuación falla la relectura de puntuaciones o ideas, la respuesta ya no es un error (el guardado era válido y reintentar duplicaba la evaluación).
- Las fechas y cantidades con separadores ("06-10-2026", "1.200.000") ya no se toman por teléfonos: se pueden compartir (RF-43) y llegan enteras a la IA (RF-45).
- La pestaña "Con IA" ya no vuelve al texto curado sin avisar cuando el carrusel ofrece ideas generales: el servidor acepta las mismas ideas que ofrece el carrusel, y este decide por la clave de la categoría.
- Borrar del diario una experiencia que venía de una nota antigua vacía también esa nota en su evaluación: ya no sale en el historial ni en la exportación.
- Los E2E con `api/` esperan también a la tabla `experiences` tras vaciar la base (evita fallos intermitentes).

### Cambiado

- `withTimeout` y `bestEffort`, en `shared/`, en lugar de copiados; quedan en inglés los últimos nombres en español (`ruta`, `esAdmin`, `existentes`, `errorActualizar`); fuera un script temporal subido por error.

## [1.2.0] - 2026-10-06

Antes de desplegar: migraciones **0013 a 0019**, en orden (ya ejecutadas en producción). Ninguna rompe datos: añaden columnas y tablas, o cambian la categoría Deporte.

### Cambiado (diseño)

- Capas CSS: Material UI va en la capa `mui` y el CSS propio (`skin.css`, clases `mlm-`) le gana sin `!important` (ADR-07, apartado 4.1). Comprobado con un E2E en navegador real.
- El selector de idioma de la cabecera es un interruptor entre las banderas de España y Reino Unido (pulsar una bandera también elige su idioma).
- Cerrar sesión es el icono típico de salir, con su nombre accesible y *tooltip*; en el menú móvil, icono y texto.

### Añadido (RF-30, líneas de ayuda)

- Pantalla pública `/ayuda`, "¿Necesitas ayuda ahora?", con y sin sesión (con la cabecera y las migas que tocan en cada caso, para poder salir): la línea 024 y el 112 con un botón para llamar, Find A Helpline para fuera de España, y que la app no es un servicio profesional ni de emergencias. Las líneas son datos estáticos; solo se consulta la sesión, para la cabecera.
- El enlace "¿Necesitas ayuda ahora?" al pie de todas las pantallas (públicas y protegidas), junto al diario de experiencias y en la pestaña "De otras personas". Igual para todo el mundo: nunca aparece por lo que alguien puntúe o escriba (RES-09).
- Las líneas pasan a `wellbeing/domain/catalog/helplines.json` (CAT-01) y sus textos a las traducciones, con tests de integridad. El *smoke* de producción comprueba también `/ayuda`.

### Cambiado (Deporte deja de ser sensible)

- Deporte ya no es categoría sensible: activarla no pide consentimiento, y entra en las ideas con IA (RF-40), las sugerencias (RF-45) y las experiencias compartidas (RF-43), como el resto. Siguen siendo sensibles Sexo y Espiritualidad. Decisión del autor ("cualquier categoría puede tener algo sensible"); reversible si llega feedback negativo. Los consentimientos ya dados se conservan como historial.
- **Migración 0018** (catálogo y copia de cada usuario): ejecutarla antes de desplegar.
- Su descripción pasa a "Actividad física y movimiento" (antes, "y salud"): **migración 0019**, que no pisa una descripción editada desde el admin.

### Añadido (RF-43, compartir experiencias que funcionan)

- Con una última puntuación de 8 o más en una categoría, cada experiencia del diario ofrece "Compartir de forma anónima", y la app lo sugiere bajo el diario. Antes de publicarse, una ventana enseña cómo la verán otras personas (solo el texto: sin nombre, fecha ni puntuación) y qué implica. Nunca en categorías sensibles ni en Pareja.
- Filtros al compartir: datos de contacto (emails, teléfonos, enlaces, números largos), consejo de salud o de dinero (los grupos clínico, profesional y financiero de `safetyTerms.json`) e insultos (`offensiveTerms.json`). Si falla alguno, no se publica y se explica qué quitar. El diario privado sigue sin validarse, y cómo se siente la persona nunca se filtra (RES-09).
- La ventana de ideas tiene pestañas cuando hay más de una fuente: "De la app" (el carrusel de siempre), "Con IA" (RF-40, en lugar del enlace "Ver la idea original") y "De otras personas (N)", con hasta 10 experiencias compartidas de esa categoría en el idioma de la interfaz, el aviso de que no son consejo profesional y "Reportar": un reporte la oculta al momento para todos, y su autor la ve como "Retirada tras un reporte" (no se puede volver a compartir).
- "Dejar de compartir" en el diario y en la sección nueva "Experiencias compartidas" de *Privacidad y datos*. La exportación (RF-05) dice qué experiencias están compartidas o retiradas; borrarlas o borrar la cuenta borra lo compartido. Apartado nuevo en la política de privacidad.
- **Migración 0017** (`experiences.shared_at`, `shared_locale`, `shared_category_key`, `reported_at`): ejecutarla antes de desplegar. `PATCH /api/categories/diary` y `/api/categories/shared` (sin funciones nuevas: 11/12).
- Abrir la ventana de ideas con categoría hace una lectura más, la de "De otras personas" (una vez; luego sale de la caché). El guardado sigue siendo de 2 peticiones (PERF-01).

### Añadido (RF-45, sugerencias de la IA a partir de una experiencia)

- Consentimiento propio en *Privacidad y datos*, "Sugerencias de la IA a partir de tus experiencias" (desactivado por defecto, aparte del de RF-40), con qué se envía, qué se quita y qué nunca. Con él, cada experiencia del diario de una categoría no sensible ofrece "Sugerir opciones con IA".
- La IA solo traduce esa experiencia a las listas cerradas ("¿Qué te ayuda?", "¿Qué te lo pone difícil?"): se ven como propuestas "Sugerido por IA" que el usuario marca o descarta; aceptar una la marca como si la tocara él (con su "✓" y el pulso en las ideas). Nunca se enseña ni se guarda texto de la IA.
- Salvaguardas: salida validada (solo claves posibles de esa categoría), datos personales quitados antes de enviar (emails, enlaces, teléfonos, números largos; los nombres no, y se avisa), nunca categorías sensibles, ids ni puntuaciones, y caída a "sin sugerencias" si algo falla o tarda más de 8 s. Proveedor *Fake* (palabras clave) en local y E2E; el modelo real, con RF-40b.
- **Migración 0015** (`profiles.ai_suggestions_enabled` y su fecha): ejecutarla antes de desplegar. Acciones `/api/accounts/ai-suggestions` y `/api/recommendations/suggest-options` (sin funciones nuevas: 11/12). La elección entra en la exportación (RF-05).
- **Pareja queda fuera de la IA** (ni ideas personalizadas ni sugerencias) sin volverse sensible: marca `aiExcluded` en el catálogo, **migración 0016** (ejecutarla antes de desplegar). No pide consentimiento para activarla; las sensibles siguen fuera siempre.
- Aviso al pulsar "Sugerir opciones con IA" si la experiencia lleva insultos o palabras ofensivas (lista curada `offensiveTerms.json`): el usuario puede enviarla igualmente o cancelar. El diario no se valida, y cómo se siente la persona ("estoy fatal", "no puedo más") nunca avisa.
- Si la función existe pero no está activada, el diario dice dónde activarla ("Actívalas en Privacidad y datos"); antes no había forma de descubrirla desde la entrevista.
- El *Fake* reconoce otras formas de la misma palabra ("viajé" → "Viajar", "comida nueva" → "Probar comidas nuevas"), para poder probarlo con frases naturales.
- La política de privacidad tiene su apartado, y los textos de RF-40 ("nunca se envían tus experiencias privadas") pasan a decir "para estas ideas", porque ya no es cierto en general.

### Añadido (RF-44, diario de experiencias)

- "Tus experiencias (privadas)" en cada pregunta: varias por categoría, con su propio "Añadir" (no hace falta puntuar), "✓ Guardada" en la línea del título, la lista de las 3 más recientes con su fecha y "Ver todas", y borrar cada una con confirmación. Siguen siendo privadas: nunca van a la IA.
- **Migración 0014** (tabla `experiences`): copia a ella las notas que ya había en las evaluaciones, con su fecha; ejecutarla antes de desplegar. La nota original se conserva en su evaluación (inmutable, RF-12), pero la interfaz ya solo enseña las experiencias: en la entrevista, en el historial de Resultados (en su día, también los días sin puntuaciones) y no en las tarjetas. Acción `/api/categories/diary` (sin función nueva: 11/12). Entran en la exportación y el borrado de datos (RF-05).
- "Guardar" vuelve a ser solo para la puntuación (antes también se activaba al escribir la nota).

### Cambiado (CAT-01, contenido curado como datos)

- Las ideas del catálogo, las situaciones de RF-42 con sus choques, las opciones de "¿Qué te ayuda?" y los términos del filtro de IA pasan de constantes en el código a JSON en `domain/catalog/` de su módulo (`ideas.json`, `situations.json`, `safetyTerms.json`, `helpOptions.json`), con la forma de las futuras tablas de ADM-04. Sin cambios de comportamiento: los tests de siempre pasan sin tocarlos.
- Tests de integridad del catálogo: claves únicas, choques que apuntan a ideas que existen, opciones de categorías estándar, siempre alguna idea general sin choques y texto en español e inglés para todo.

### Añadido (RF-42, situaciones que lo ponen difícil)

- "¿Qué te lo pone difícil?" en cada pregunta con una puntuación baja (o una idea abierta): situaciones de una lista cerrada (salir de casa, sitios con mucha gente, dar el primer paso…), nunca rasgos ni salud, solo las que afectan a las ideas de esa categoría. Se guardan al momento.
- Las ideas que chocan con lo marcado no se proponen: ni en el carrusel, ni al crear una recomendación nueva, ni personalizadas por IA (el servidor lo rechaza). Las situaciones no se envían a la IA. Si chocan todas las de una categoría, se usan las generales.
- **Migración 0013** (`categories.difficulty_tags`): ejecutarla antes de desplegar. Acción `/api/categories/difficulties` (sin función nueva: 11/12). Entran en la exportación de datos (RF-05).
- La lista de situaciones y qué idea choca con cuál, pendientes de revisión del autor (en la historia RF-42).
- Reacción al marcar una opción (aquí y en "¿Qué te ayuda?"): un "✓" con lo que cambia ("Ideas actualizadas", "Lo tendrán en cuenta", "Para tus próximas ideas" o "Guardado"), en la línea de su título para que al irse no salte nada (en móvil, dentro del título un momento); y "Ideas para Economía (4)" dice cuántas quedan y da un pulso suave (sin pulso con "reducir movimiento"). "Guardar" no se activa: crearía una evaluación sin cambio de puntuación.
- Los tres títulos de cada pregunta llevan icono y flecha para que se vea que se despliegan; "¿Qué te ayuda en esta área?" pasa a "¿Qué te ayuda?". "Tu experiencia (privada)" se cierra con su título o con una X que borra lo escrito. "Ideas para…" va debajo de las tres, como su resultado.

## [1.1.0] - 2026-10-04

### Cambiado (proyecto)

- El repositorio pasa a llamarse `my-life-mirror` (antes `my-sims`), igual que el paquete y el Supabase local (`project_id`). En una copia ya clonada: `git remote set-url origin https://github.com/MACruzDeveloper/my-life-mirror.git`, y parar el Supabase local antiguo (`npx supabase stop --project-id my-sims`) antes de arrancar el nuevo, que empieza vacío.

### Cambiado (UX-07, primera entrevista por pasos)

- La primera entrevista va por pasos, con un indicador arriba: 1) introducción y escala, con "Empezar"; 2) "¿De qué quieres hablar?", con cada categoría como un botón grande (nombre y descripción) que se marca al tocarlo, "Elegir todas" y las sensibles aparte con su consentimiento; 3) las preguntas, con las categorías en su acordeón y la introducción plegada. Así se ve qué preguntas se añaden, y en el móvil se gana pantalla. Quien ya tiene respuestas entra directamente a actualizar.

### Cambiado (UX-06, distribución de la entrevista y menú plegable)

- Al actualizar la entrevista, "Tus categorías" y "Requieren tu consentimiento" van en dos acordeones plegados con cuántas hay activas ("2 de 6 activas"): en escritorio, en la columna derecha encima del progreso; en móvil, encima de las preguntas. En la primera entrevista se eligen en su paso (UX-07).
- El menú de Mi perfil es un `Drawer` de Material UI con iconos: en escritorio se puede plegar a solo iconos (se recuerda en el navegador); en móvil se abre con un botón que muestra la sección actual ("☰ Entrevista"), para no confundirlo con el menú de la cabecera.
- La introducción y las preguntas de la entrevista van en dos bloques con fondo distinto (las preguntas, con su título "¿Cómo te sientes en cada una?").
- La columna derecha de la entrevista (categorías y progreso) se queda fija entera al desplazarse; el progreso también es un acordeón (abierto por defecto, con el resumen visible al plegarlo).
- Cabecera oscura y fija arriba; al bajar se compacta (menos altura y letra más pequeña) con una transición breve.
- Una categoría recién añadida sale la primera y entra con una animación breve de derecha a izquierda (solo `transform`/`opacity`; ninguna con "reducir movimiento").
- *Breadcrumbs* a la izquierda en las pantallas protegidas; la entrevista sin margen superior.

### Cambiado (UX-05, respuesta inmediata en la entrevista)

- Cada categoría de la entrevista tiene su propio botón "Guardar", junto a su puntuación y su experiencia, y guarda solo esa categoría. Desaparece el botón único "Guardar cambios" del final, que con varias categorías abiertas quedaba fuera de la vista.
- Al guardar: "Guardado ahora" en la propia categoría; si el guardado abre una idea nueva (puntuación baja), una ventana "Cambios guardados" con la idea (personalizada si RF-40 está activado), el aviso y los enlaces a Resultados e Inicio. Si falla, el error sale en la categoría.
- Bajo cada pregunta, la última actualización ("Última actualización: 18 de septiembre de 2026 · 6 → 4") y tu última experiencia (privada).
- El historial de cambios pasa de la entrevista a Resultados, agrupado por día (con el cambio del día por categoría y sus experiencias).
- El "Guardar" de cada categoría va a la derecha de su puntuación (debajo en móvil si no cabe).
- La ventana de ideas es un carrusel con las 5 ideas de la categoría (primero la recomendada, "Idea 2 de 5"), en la entrevista, Inicio y Resultados.
- Las categorías con una idea abierta enseñan "Ideas para Economía" en su pregunta.
- En escritorio, la columna derecha de la entrevista muestra el progreso: cuántas categorías están respondidas y el estado de cada una (sin responder, sin guardar, guardada hoy o el día X); tocar una lleva a su pregunta.
- RF-40 v1.1: la IA reescribe la idea que se ve en el carrusel (ya no elige entre las 5), y una idea personalizada se reescribe si cambian las opciones de "¿Qué te ayuda?" de su categoría. **Migración 0012** (`personalized_ideas` por recomendación, idea e idioma, con las opciones usadas): ejecutarla antes de desplegar.

### Cambiado (PERF-01, menos llamadas al guardar)

- El `POST /api/assessments` devuelve también las últimas puntuaciones y las recomendaciones abiertas; la entrevista las pone en la caché y solo vuelve a pedir el historial. De 4 llamadas a 2 por guardado, y el modal de la idea sale en la mitad de tiempo (medido en local). Un E2E lo vigila.
- La barra de desplazamiento de la columna derecha, fina y semitransparente; sus acordeones, sin bordes ni sombras.

### Corregido (entrevista)

- Si las categorías o las puntuaciones no cargaban, el aviso se quedaba hasta volver a entrar: ahora tiene "Reintentar". Sigue sin haber reintentos automáticos (un fallo se enseña, no se esconde).

### Corregido (UX-06)

- Con `npm run dev:local` abierto, lanzar los E2E rompía la app ("Invalid hook call", "Cannot read properties of null (reading 'useContext')", dos copias de `@emotion/react`): los dos servidores de Vite compartían la caché de dependencias (`node_modules/.vite`) y, al re-empaquetarla uno, el navegador del otro mezclaba versiones. Cada servidor tiene ahora la suya (`VITE_CACHE_DIR`): `.vite` (`npm run dev`), `.vite-local` (`dev:local`), `.vite-e2e` y `.vite-e2e-api` (los tests).
- Las consultas pasan a `fetch` la señal de cancelación de TanStack Query (`AbortController`): una carga cancelada u obsoleta aborta su petición en lugar de solo ignorar la respuesta.
- Al abrir una idea personalizada en Inicio se hacían dos peticiones iguales (una sin las opciones de "¿Qué te ayuda?", porque las categorías aún no habían llegado, y otra con ellas). Ahora espera a tener las categorías.

- El menú lateral de Mi perfil quedaba por encima de la cabecera fija al desplazarse.
- Si se abría una idea justo después de marcar una opción de "¿Qué te ayuda?", podía escribirse con las opciones de antes (el guardado aún no había llegado al servidor) y quedarse así en la caché. Ahora, cuando el servidor confirma la opción, se cancela lo que estuviera en curso y las ideas personalizadas se vuelven a pedir (invalidar sin cancelar no repetía una primera carga en curso). Lo destapó un E2E que fallaba 1 de cada 4 veces.
- Al reactivar una categoría con puntuaciones guardadas, su pregunta salía "sin responder" y un segundo después saltaba a la puntuación guardada. Ahora aparece ya con ella.

### Corregido (E2E)

- Los E2E con `api/` fallaban de vez en cuando (1 de cada 4-5 ejecuciones): tras `supabase db reset`, la API local tarda un instante en volver a ver las tablas ("Could not find the table … in the schema cache"). El script espera a que responda por ellas antes de empezar. Seis ejecuciones seguidas sin fallos.

### Cambiado (imports)

- Imports del código del servidor con `#shared/…` y `#modules/…` (imports nativos de Node, sección `imports` de `package.json`) en lugar de rutas relativas largas (`../../../shared/domain/locales.js` → `#shared/domain/locales.js`): 265 imports en 72 archivos. Dentro del mismo módulo siguen relativos; los componentes de `ui/` siguen con `@`.
- `check:api` copia el mapeo `imports` a su `package.json` temporal (sin él, cada función daba una falsa alarma al cargar). Antes de convertir nada se comprobó con un `vercel build` real: las 11 funciones cargan desde su salida.

### Cambiado (código)

- Los términos del filtro de ideas con IA pasan a `ideaSafetyTerms.json` (por idioma y tipo, con `*` para "y lo que siga"), fuera del código y solo en el servidor.
- Listas de valores en un solo sitio (`as const` con el tipo derivado): roles (estaban copiados en 4 sitios), género (en 3), estados de categoría y de recomendación, tendencias, bandas, periodos, entornos. Las validaciones de la API (`z.enum`) y la interfaz las importan.

### Cambiado (infraestructura)

- *Keep-alive* de Supabase cada 5 días en lugar de a diario (la pausa llega a los 7; el hueco más largo entre ejecuciones es de 5 días).
- El Supabase local vuelve a arrancar solo al abrir Docker Desktop: `scripts/local-supabase.mjs` marca sus contenedores "reiniciar salvo que se paren" (sin docker-compose). `npx supabase stop` lo apaga.

### Añadido (RF-40a, ideas personalizadas con IA contra un *Fake*)

- Interruptor "Ideas personalizadas con IA" en *Privacidad y datos* (desactivado por defecto, solo si el despliegue tiene proveedor), con qué se envía y qué nunca. Desactivarlo borra las ideas personalizadas.
- Al abrir una idea, si está activado: la IA elige una de las ideas curadas de esa categoría y la reescribe con lo que le ayuda al usuario (RF-41) y su tendencia; se ve con la etiqueta "Personalizada con IA" y la original a un clic, siempre con el aviso de RES-05. Se guarda y no se vuelve a pedir.
- Caída segura al texto curado en cualquier duda: sin activar, sin proveedor, categoría sensible, error, tiempo agotado, filtro (`checkIdeaSafety`, con un conjunto de evaluación de 22 casos) o revisión.
- Catálogo de ideas de 2 a 5 por categoría (es/en), redactadas con ayuda de IA y **pendientes de revisión del autor**.
- Migración `0011_personalized_ideas.sql`; `api/recommendations/[action].ts` con `personalize` (11/12 funciones) y la acción `/api/accounts/ai-ideas`; la sesión dice si la función está disponible. Variable `AI_IDEAS_PROVIDER` (`fake` en local y E2E; sin valor en producción hasta RF-40b).
- Política de privacidad: apartado de ideas con IA. Exportación y borrado de datos (RF-05) incluyen la elección y las ideas.

### Corregido

- Escribir en "Tu experiencia (privada)" iba lento (~1 s por palabra en un móvil medio): cada tecla volvía a pintar la entrevista entera. El campo guarda su texto en su propio componente (`ExperienceNote`) y la entrevista solo se entera de si tiene texto o no: de 169 ms a 24 ms por tecla con la CPU 6 veces más lenta.
- `UpdateProfile` reconstruía el perfil campo a campo: guardar el nombre habría desactivado sin avisar la elección de RF-40. Ahora parte del perfil existente.
- El test "todas las plantillas tienen texto en es/en" pasaba nombres de categoría en vez de claves y solo comprobaba las generales; ahora comprueba las 45 de categoría y las 3 generales.

### Añadido (RF-41, experiencias por categoría)

- "¿Qué te ayuda en esta área?" en cada pregunta de la entrevista: 5-7 opciones propias de cada categoría estándar, que se guardan al momento (optimista, se deshace si el servidor falla). Son lo único que podrá usar la IA de RF-40, y solo si el usuario lo activa.
- La nota pasa a "Tu experiencia (privada)", con el aviso de que solo la ve el usuario y nunca se envía a la IA ni se comparte.
- Migración `0010_category_experience.sql` (`categories.experience_tags`), caso de uso `SetCategoryExperience` (solo acepta opciones de esa categoría), acción `/api/categories/experience` (sin función nueva: 10/12). Las opciones entran en la exportación de datos (RF-05). E2E: se guarda y sigue marcada al recargar.

### Cambiado (limpieza)

- Últimos restos en español del pase anterior: nombres locales en las desestructuraciones de los handlers (`verifySession: verificarSesion`), el método `registrar` de `AuthProvider` (→ `register`) y los nombres de las funciones internas de seis casos de uso.

### Cambiado (UX-04)

- El historial de cambios de la entrevista empieza plegado ("Ver mi historial (N)"); al abrirlo, una línea de tiempo por meses con los 5 guardados más recientes y "Ver más". Mismos datos y caché: abrir y cerrar no repite llamadas.

### Cambiado

- Código en inglés en un pase completo: módulos `cuentas` → `accounts`, `consentimiento` → `consent`, `bienestar` → `wellbeing`, `notificaciones` → `notifications`; ~60 archivos renombrados (`IniciarSesion` → `LogIn`, `OtorgarConsentimiento` → `GrantConsent`, `RolUsuario` → `UserRole`…) y ~750 identificadores (`obtenerAppContext` → `getAppContext`…). Hecho con el servicio de lenguaje de TypeScript, que cambia cada referencia y rechaza un nombre que choque con otro ya visible. Sin cambios de comportamiento: 419 tests, E2E con base de datos local y `check:api` en verde.
- Se quedan en español a propósito: columnas de la base de datos, claves de categoría, claves y variables de i18n, la cookie `sesion` y los campos JSON de la API (ver AGENTS.md).
- Los campos del log estructurado pasan a inglés: `level`, `message`, `route`, `userId`.
- E2E con `api/` en GitHub Actions solo en las PRs a `main` (entregas a producción) hasta final de octubre; a mano desde la pestaña *Actions* cuando se quiera.

### Añadido (documentación)

- `docs/README.md`: mapa de toda la documentación (una línea por documento), recorrido de 20 minutos y reglas para que no crezca sin control.
- Aviso al principio de los 5 diagramas de análisis: son el modelo conceptual de septiembre, no el diseño actual, con la equivalencia de nombres.

### Eliminado

- `src/modules/recomendaciones/`: carpeta vacía, duplicada de `recommendations/`.
- Esqueletos vacíos de módulo (`notifications/`, capas vacías de `panel/` y `wellbeing/`) y los `.gitkeep` de carpetas que ya tienen código.
- Los apartados "Próximo paso" de 15 documentos (eran notas de la conversación de trabajo; lo pendiente vive en el tablero). Los dos con contenido propio pasan al tablero: la validación ética con el tutor (RF-29/RES-09) y la idea de `requestId` en los logs. El de ADR-02 era una regla de uso y pasa a llamarse "Mantenimiento".

## [1.0.1] - 2026-09-29

### Corregido

- En producción, recargar cualquier página que no fuera la portada (o abrir un enlace directo, como el del correo de recuperar contraseña) daba 404: Vercel no sabía que esas rutas son de la app. `vercel.json` reescribe a `index.html` las rutas sin extensión que no son de `api/` (ni de Vite en `vercel dev`).

### Añadido

- `npm run smoke:prod` (`scripts/smoke-prod.mjs`): comprueba un despliegue real sin crear datos (portada, rutas de la app al recargar, funciones en Dublín, conexión con Supabase, 404 en `api/` inexistente).
- Workflow **Smoke producción**: lo ejecuta automáticamente tras cada despliegue de producción de Vercel.

## [1.0.0] - 2026-09-29

Primera entrega a producción (`main`): cierre del Ciclo 1 (MVP). Reúne todo lo fusionado en `develop` desde la 0.1.0.

### Añadido

- **RF-04** — módulo `consentimiento` (dominio + aplicación): entidad `Consentimiento`, casos de uso `OtorgarConsentimiento`/`VerificarConsentimiento`. Idempotente por versión de política. Cierra el Sprint 1; disparador real y persistencia Supabase llegan con RF-06/RF-07 (ver más abajo).
- **RNF-13** — roles de usuario (`usuario`/`premium`/`admin`) en `UsuarioAutenticado`, guardados en `app_metadata` de Supabase (no autoasignable por el propio usuario). Base para el futuro rol de administrador y para RN-11 (premium).
- **RF-03** — perfil de usuario (nombre, fecha de nacimiento, género opcional, zona horaria): entidad `Profile`, casos de uso `UpdateProfile`/`GetProfile` (upsert parcial), adaptador en memoria, vista `ProfileForm` (mobile-first, con precarga, selector de fecha nativo) y endpoint `api/accounts/profile.ts`. `name` se captura ya en el registro (RF-01), no aquí.
- `ProtectedLayout` (`shared/ui/`): envoltorio común a las pantallas protegidas (`Header` + breadcrumbs opcionales), usado ahora por `Home` y la nueva pantalla de perfil.
- Enlace a `/perfil` en el `Header`, que ahora muestra `name` (con el email como reserva) vía `/api/accounts/session` — sin llamada aparte a `/api/accounts/profile`.
- Filosofía mobile-first adoptada para todo el frontend (RNF-06 ampliado).
- **RF-06/RF-07** — catálogo de 9 categorías estándar (módulo `categories`), sembrado por usuario en el primer `ListCategories`; `ActivateCategory`/`DeactivateCategory` sobre `CategoryRepository` (Supabase real desde el principio). Activar una categoría sensible sin consentimiento devuelve `ConsentRequiredError` (nuevo en la jerarquía `DomainError`) — el frontend muestra un modal que llama al primer endpoint real de RF-04 (`api/consent/grant.ts`) y reintenta. Vista `CategoriesPage`, endpoints `api/categories/index.ts`, `api/categories/activate.ts`, `api/categories/deactivate.ts`.
- **RF-10** — entrevista personal (los requisitos la llaman check-in): módulo `assessments` (`Score` 1-10, `Assessment` inmutable, `RecordAssessments` todo o nada con nota opcional), persistencia Supabase desde el principio (`supabase/migrations/0004_assessments.sql`), endpoint `api/assessments` (POST guarda, GET devuelve la última puntuación por categoría vía `GetLatestScores`), pantalla `/perfil/entrevista` (conversación con avatares por defecto, elegir categorías + "Seleccionar todas", puntuación parcial, botones 1-10 sin valor por defecto oculto) y `/perfil/resultados` (tarjetas con color por banda: rojo/naranja/amarillo/verde, suaves y siempre con número y texto). Sin periodos (RF-09) ni recomendaciones (RF-18) todavía.
- Plan de métricas DORA y Flow para la revisión de calidad ([02_Metricas_DORA_y_Flujo.md](docs/project-management/02_Metricas_DORA_y_Flujo.md)); solo planificación.
- `PrivacyPolicyPage` (`/politica-privacidad`, pública, RNF-05): antes del modal de consentimiento no había nada real que leer. Enlazada desde el modal; muestra la misma `VERSION_POLITICA_ACTUAL` que valida el backend. Contenido de borrador razonable para un TFM, no redactado por asesoría legal.

### Añadido (RNF-10)

- Selector de idioma en las páginas públicas (portada, registro, login, recuperar contraseña, política): `LanguageSwitcher` compartido con la cabecera y nuevo `PublicLayout`. El botón se nombra en el idioma de destino ("English"/"Español"). Test E2E: se cambia a inglés en la portada y la elección se recuerda tras recargar.

### Añadido (ADM-02, multidioma)

- El admin crea las categorías con nombre y descripción en **cada idioma soportado** (hoy español e inglés, todos obligatorios; ningún nombre se repite en ningún idioma). Los textos viven en la nueva tabla `category_translations` (una fila por categoría e idioma) y la interfaz los resuelve **por id de catálogo** (`GET /api/categories/translations`, `useCategoryLabel`), en entrevista, historial, Resultados, evolución, radar y recomendaciones. Mismo modelo para las 9 estándar y las del admin. Lista de idiomas en un único sitio (`shared/domain/locales.ts`); el formulario y la tabla del admin se generan a partir de ella. `AdminCategories` reescrito con identificadores en inglés.
- `supabase/migrations/0009_category_translations_table.sql`: tabla `category_translations`, `category_catalog.key` (clave estable de las estándar, usada por ejemplos y recomendaciones en lugar del nombre) y `categories.catalog_id` (FK, en lugar de emparejar por nombre). Migra los datos de la 0008 y borra sus columnas; repetible.

### Cambiado (ADM-02)

- Sustituido el primer planteamiento bilingüe (columnas `name_en`/`description_en` de la migración 0008 y campos `nameEn`/`categoryNameEn` en los DTO): no escalaba a más idiomas. Eliminadas también las claves i18n `categoriasEstandar.*`.

### Corregido (RNF-10)

- El despliegue de la PR fallaba en `npm run build`: el caso de uso ya exigía los campos en inglés pero `api/admin/categories` no los aceptaba (trabajo que había quedado a medias). Corregido y comprobado con `npm run build` y `npm run check:api`.

- Los nombres y descripciones de las categorías estándar salían en español con la interfaz en inglés (vienen de la base de datos). Ahora se traducen al mostrarlos en entrevista, historial, Resultados, tarjetas de evolución, radar y recomendaciones (primero con claves `categoriasEstandar.*`; después con el modelo por id descrito en ADM-02, multidioma). La lista de ejemplos de la entrevista usa la `key` de la categoría (se elimina el `EXAMPLES_KEY` duplicado).

- `<html lang>` fijo en `en` con la app en español: ahora sigue al idioma elegido (lectores de pantalla).

### Añadido (gestión)

- Guion de la demo de cierre ([04_Guion_Demo_Cierre.md](docs/validation/04_Guion_Demo_Cierre.md)): preparación de la primera entrega a producción, demo de 25 minutos, preguntas probables. `E2E_VIDEO=1 npm run test:e2e:api` graba un vídeo de cada test (plan B de la demo).
- `scripts/sql/simulated-history.sql`: historial simulado de 12 meses para un usuario (una entrevista al mes, solo en sus categorías activas, antes de su primera respuesta real y enlazando con su puntuación actual), para ver la evolución y el radar en desarrollo y en la demo. Repetible y reversible (marca en los microsegundos de `recorded_at`). Probado sobre las 9 migraciones con PGlite.
- Primera revisión de métricas DORA y Flow ([02_Metricas_DORA_y_Flujo.md](docs/project-management/02_Metricas_DORA_y_Flujo.md) apartado 7) y dos reglas de flujo nuevas en el tablero.

### Añadido (verificación y documentación)

- Workflow de GitHub Actions **E2E con api** (`.github/workflows/e2e-api.yml`): en cada PR levanta un Supabase local y ejecuta `npm run test:e2e:api`; guarda el informe HTML como artefacto. Sin secretos: nunca toca la base real.
- `npm run dev:local`: la app completa contra el Supabase local (http://localhost:5175), sin cuentas ni `.env`. Lógica común con `test:e2e:api` en `scripts/local-supabase.mjs`; `vite.e2e.config.ts` pasa a `vite.local.config.ts`.
- `README.md` reescrito (era la plantilla de Vite): qué es la app, cómo probarla en local, cómo entrar como administrador, tests y cómo verlos funcionar.
- Plan de verificación, apartado 1.2.1 "Cómo ver que funciona".

### Cambiado (documentación)

- Referencias a apartados escritas con la palabra ("ADR-03, apartado 6.1") en lugar del símbolo de sección, en todo el repositorio.
- Numeración de apartados: "1bis/1ter/2bis/6bis/7bis/7ter" pasan a subapartados decimales (1.1, 1.2, 2.1, 6.1, 5.1, 6.1) en ADR-03, ADR-04, ADR-06, ADR-09 y el plan de verificación, con las referencias actualizadas en 29 archivos.

### Añadido (verificación)

- `npm run test:e2e:api`: tests E2E con `api/` contra un Supabase local en Docker (`supabase/config.toml`; la base se vacía y se reaplican las migraciones en cada ejecución). Servidor propio en Vite (`e2e/support/apiDevServer.ts`, rutas como Vercel, probado con Vitest) que se niega a arrancar si la base no es local y aísla la memoria de cada petición. Page Objects en `e2e/api/pages/`; 9 tests en móvil y escritorio (registro, login, cerrar sesión, consentimiento, entrevista, panel, idea, exportar y eliminar la cuenta).

### Corregido (despliegue)

- E2E con `api/` en GitHub Actions: el test de contraseña incorrecta fallaba en móvil (solo en CI, más lento). El Page Object elegía el menú móvil o el botón de escritorio con `isVisible()`, que no espera; ahora decide por el ancho de pantalla. Comprobado con 90 repeticiones en paralelo.

- Login, registro y el resto de la API devolvían 500 en la *preview* de Vercel: `Cannot find module …/http/router`. Las funciones corren como ESM nativo de Node, que no resuelve imports relativos sin extensión, y ni los tipos (`bundler`) ni `vercel dev` lo detectaban. Imports con `.js` en todo lo alcanzable desde `api/`, `api/tsconfig.json` en `nodenext`, y `npm run check:api` (también en el pre-push) comprueba ahora los archivos de `src/` que `api/` alcanza y carga cada función en Node.

### Cambiado (rendimiento y móvil)

- Iconos de `@mui/icons-material` (importados por ruta) en lugar de cinco SVG copiados a mano; sin cambio de tamaño en el paquete.

- Funciones de Vercel en Dublín (`vercel.json`, `"regions": ["dub1"]`), junto a la base de datos de Supabase (Irlanda); antes corrían en Washington y cada consulta cruzaba el Atlántico.
- **UX-03** — cabecera en móvil con menú (Inicio, Administración si es admin, Mi perfil, nombre, Cerrar sesión) en lugar de cinco botones; desde `sm`, sin cambios.
- Páginas públicas de cuenta con margen lateral en móvil y alineadas con las migas (`PublicFormBox`, sustituye 8 copias del mismo estilo).

### Añadido (calidad)

- Quality gates con Husky: `pre-commit` ejecuta lint y `typecheck`; `pre-push` ejecuta `npm run verify` (lint, tests con cobertura, build, `check:api` y e2e). Cobertura con `@vitest/coverage-v8` y umbral solo sobre la lógica de negocio (dominio + aplicación: 90/80/95/95; medido 95/87/99/98). Nuevos scripts `typecheck`, `test:coverage`, `verify`.

### Añadido (UX-02, destacar las propuestas)

- Cada tarjeta del panel escribe la banda de su puntuación ("Bajo", "Casi bajo", "Medio", "Bueno") junto al número, con los mismos textos que Resultados (`BAND_LABEL_KEYS` en `scoreBand.ts`, compartido).
- Resumen "Ideas para ti" arriba del panel (`IdeasSummary`) con un botón por recomendación abierta ("Idea para Economía"), que abre la misma ventana con el aviso de RES-05. `RecommendationButton` acepta una etiqueta opcional.

### Añadido (UX-01, guía de primer uso)

- "Cómo funciona" en tres pasos numerados (`HowItWorks`, `shared/ui/components/`) en la portada y en la bienvenida de Inicio de primera vez.
- La primera entrevista explica los pasos de la pantalla en la burbuja del entrevistador, con el nombre real del botón de guardar; al actualizar respuestas no se repiten.
- "Cómo leer esta página" en el panel (`DashboardGuide`): explica equilibrio, evolución, "Una idea para ti" y "Actualizar mis respuestas"; se cierra con "Entendido", se recuerda en `localStorage` (a salvo si el navegador lo bloquea) y se puede reabrir.

### Añadido (validación)

- Guion del test de usabilidad del MVP ([docs/validation/01_Guion_Test_Usabilidad.md](docs/validation/01_Guion_Test_Usabilidad.md)): preparación, cómo dirigir la sesión (pensar en voz alta, sesgo de cercanía), 8 tareas del flujo completo con lo que observar en cada una, SUS, preguntas sobre el tono (RN-04/RES-07) y regla de decisión por gravedad. Hoja de resultados lista para rellenar ([02_Resultados_Test_Usabilidad.md](docs/validation/02_Resultados_Test_Usabilidad.md)). Versión corta en inglés para la sesión real (~20 min, 5 tareas, 5 preguntas): [03_Short_Test_Script_EN.md](docs/validation/03_Short_Test_Script_EN.md).
- Resultados de la sesión de validación (27 sept.): RN-04 se cumple según lo declarado; un problema de gravedad 3 (guía de primer uso, corregido con UX-01); T5 no se intentó por decisión de la participante; tres ideas para el Ciclo 2.

### Añadido (RF-15)

- **RF-15** — radar de equilibrio ([historia](docs/user-stories/RF-15-radar-equilibrio.md)): tarjeta "Tu equilibrio" en Inicio, encima de la evolución, con la última puntuación de cada categoría activa y puntuada. Plantilla genérica `RadarChart` en `shared/ui/charts/RadarChart/` (reutiliza `useEChart`; modo compacto en móvil para que quepan nombres largos). Lógica en `assessments/ui/balance/` (`buildBalance`, `BalanceCard`): orden fijo del catálogo, escala 0-10, mínimo tres categorías, lista de las que faltan por puntuar, descripción textual y "Ver datos". Sin endpoint nuevo; carga diferida.

### Corregido (RF-15)

- `escapeHtml` para los tooltips de ECharts, que se pintan como HTML: los nombres de categoría (que puede crear el admin) ya no pueden inyectar HTML.
- Tests intermitentes con toda la batería en paralelo (flujo de consentimiento, gráficos diferidos de Inicio): espera asíncrona de Testing Library de 1 s a 3 s en `tests/setup.ts`.

### Añadido (infraestructura)

- `.github/workflows/supabase-keep-alive.yml`: una consulta diaria mínima (solo lectura, clave pública *anon*, sin permisos sobre el repositorio) para que Supabase Free no pause el proyecto por inactividad; si Supabase no responde 200, el job falla y GitHub avisa. Necesita los secretos `SUPABASE_URL` y `SUPABASE_ANON_KEY` y que la rama por defecto sea `develop` (ver ADR-03 apartado 6.1).

### Cambiado (estructura y nombres)

- Gráficos reorganizados como plantillas genéricas en `src/shared/ui/charts/`: `TimeLineChart` (configurable por props), `useEChart`, `echarts.ts`, `timeWindow.ts`, `ChartDataTable`. Lo específico de la evolución, en `assessments/ui/evolution/` (`EvolutionPanel`, `PeriodSelector`, `CategoryEvolutionCard`, `scoreHistory`). Inicio dividido en `panel/ui/home/` (`Home`, `FirstTimeWelcome`, `LoadErrorState`, `Dashboard`).
- Recomendaciones (RF-18): la nota en la tarjeta pasa a un botón destacado "Una idea para ti" que abre una ventana con la idea y el aviso de RES-05 (`RecommendationButton`; se elimina `RecommendationNote`).
- Identificadores en inglés en todo lo tocado: `InterviewPage` (≈60 nombres, p. ej. `borradores` → `draftScores`, estados `listo/guardando/guardado` → `idle/saving/saved`), `InterviewHistory`, `Header` (`onCerrarSesion` → `onLogout`), `ResultsPage`, `ScoreCards` (`resultados/extraFor` → `latestScores/renderCardExtra`) y sus tests. Renombrado con el servicio de lenguaje de TypeScript (solo identificadores reales, respetando el ámbito).

### Añadido (RF-16)

- **RF-16** — evolución temporal de cada categoría ([historia](docs/user-stories/RF-16-evolucion-temporal.md)), que cierra RN-03 (Must). En Inicio, `EvolutionCards` (dos columnas): una tarjeta por categoría activa con su puntuación actual y un gráfico de líneas con **Apache ECharts** (`CategoryTrendChart`; nueva dependencia `echarts`, importación por partes y carga diferida: ~175 kB comprimidos solo en Inicio). Eje 1-10 fijo y eje por meses con la misma ventana para todas las tarjetas, elegida con un selector 6 meses / 12 meses / Todo y flechas de periodo (6 meses por defecto en móvil). Tooltip con puntuación y fecha, descripción textual y tabla "Ver datos" como alternativa accesible. Lógica pura en `trendChart.ts` (`periodWindow`, `buildTrendOption`). `buildCategoryTimeSeries` transforma el historial existente (`GET /api/assessments/history`): sin endpoint nuevo, 10 de 12 funciones. Resultados conserva las tarjetas de detalle y se enlaza desde Inicio.

### Añadido (RF-14)

- **RF-14** — panel general en `/inicio` ([historia](docs/user-stories/RF-14-panel-general.md)): formaliza y cierra lo ya construido durante RF-18 — una tarjeta por categoría activa con su última puntuación, compuesta con su recomendación abierta si la hay. Sin caso de uso `ConsultarPanelGeneral` combinado en el servidor a propósito (ver "Nota de diseño" de la historia): se compone en `Home.tsx` a partir de `GetLatestScores` y `ListRecommendations`, ya independientes y cacheados. RF-15 (radar), RF-16 (evolución) y RF-17 (puntuación global) quedan fuera — RN-03 (evolución histórica) traza a RF-16, no a RF-14.

### Corregido (RF-14)

- `Home`: un fallo al cargar las puntuaciones se mostraba con el texto de bienvenida de "primera vez" ("Empecemos por conocerte"), confundiendo un error técnico con un usuario nuevo. Ahora tiene su propio estado, con aviso y botón para reintentar.

### Cambiado (RF-10 / RF-14 / RF-39)

- Entrevista: cada categoría activa sin responder lleva la etiqueta "Sin responder" (lila suave, sin tono de alarma) y hay una fila de accesos directos a cada pregunta; la pantalla se titula "Tu entrevista" solo la primera vez y "Actualiza tus respuestas" después. En Inicio y Resultados el acceso pasa de "Nueva entrevista"/"Hacer una entrevista" a "Actualizar mis respuestas" cuando ya hay respuestas.
- Colores planos en vez de degradados (bandas de puntuación y fondo de la entrevista); `BAND_GRADIENTS` eliminado.
- Cabecera: enlace "Inicio", a la izquierda de "Administración".

### Eliminado

- `panel.nuevaEntrevista` (i18n), sustituida por `entrevista.actualizarRespuestas`.

- `panel.descripcion` (i18n): texto residual del placeholder de `Home` anterior a RF-14 ("Tu panel llegará pronto…"), sin ningún uso ya en el código.

### Añadido (RF-18)

- **RF-18** — recomendaciones ([historia](docs/user-stories/RF-18-recomendaciones.md)). Módulo `recommendations`: entidad `Recommendation` (RD-04, estado ya modelado; solo se crea `pending`), catálogo curado de plantillas por categoría estándar (2 cada una) y generales de reserva para las que cree el admin, umbral por variable de entorno `RECOMMENDATION_THRESHOLD` (defecto 5), `GenerateRecommendations` (como mucho una abierta por categoría, rotación de plantillas) y `ListRecommendations` (solo mientras la categoría está activa y la puntuación sigue bajo el umbral). `RecordAssessments` avisa a un oyente opcional después de persistir (equivalente en proceso del evento de dominio, sin Outbox); un fallo se registra y no deshace el guardado. Tabla `recommendations` (`supabase/migrations/0007_recommendations.sql`), `GET /api/recommendations` (10 de 12 funciones), nota discreta "Una idea para ti" en las tarjetas de Inicio y Resultados con el aviso de RES-05 y textos ES/EN. Cubierta por RF-05: se exporta y se borra con la cuenta.

### Añadido (ADM-03)

- **ADM-03** — el admin gestiona cuentas de otros usuarios: cambiar rol, suspender/reactivar (bloqueo de Supabase + rechazo de sesiones abiertas), eliminar (reutiliza el borrado de RF-05, `EraseUser`), crear con contraseña temporal mostrada una sola vez, cambiar email/nombre y enviar enlace de recuperación. Las acciones sensibles piden la contraseña del propio admin; nadie cambia su rol, y no se suspende ni elimina a un administrador (siempre debe existir uno). Auditoría en la tabla `admin_audit_log` (`supabase/migrations/0006_admin_audit_log.sql`: solo inserción, sin datos personales), con los fallos de contraseña anotados; los 403 van al log operativo. Handlers en `src/shared/infrastructure/http/handlers/admin/` servidos desde `api/admin/[action].ts` (una función). `/admin` gana las pestañas Usuarios (rediseñada) y Auditoría. `ListUsers` incluye el nombre y si la cuenta está suspendida.

### Añadido (RF-05)

- **RF-05 / RNF-12** — exportar y eliminar mis datos ([historia](docs/user-stories/RF-05-exportar-eliminar-datos.md)). `ExportUserData` devuelve un JSON descargable (cuenta, perfil, categorías, consentimientos y evaluaciones con nombres, fecha y versión del formato); `DeleteAccount` exige la contraseña (comprobada en el servidor con el email de la sesión), borra evaluaciones → categorías → consentimientos → perfil y por último la cuenta de acceso (repetible si algo falla), y borra la cookie. Nuevos métodos en los puertos: `deleteByUserId` (evaluaciones, categorías, perfil), `buscarPorUsuario`/`eliminarPorUsuario` (consentimientos), `eliminarUsuario` (`AuthProvider`). Acciones `export-data` y `delete-account` en `api/accounts/[action].ts` (sin funciones nuevas). Pantalla `/perfil/datos` ("Privacidad y datos") con cuadro de confirmación. El derecho al olvido prevalece sobre la inmutabilidad de RF-12. El único administrador no puede eliminar su cuenta (409, mensaje propio): siempre debe existir uno; se comprueba en el caso de uso antes de pedir la contraseña.

### Añadido (panel de administración)

- `npm run check:api` (`scripts/check-api-types.mjs`): compila `api/` como lo hace Vercel (config leída sin `extends`, `nodenext` por defecto), para detectar antes de subir el fallo de despliegue de `api/tsconfig.json`.
- **ADM-02** — catálogo global de categorías gestionable por el admin: tabla `category_catalog` (`supabase/migrations/0005_category_catalog.sql`, con las 9 estándar), casos de uso `ListCatalog`/`AddCatalogCategory`/`RetireCatalogCategory`, endpoints `api/admin/categories` y `api/admin/categories/retire`, pestaña "Categorías" en `/admin`. Añadir: la categoría llega inactiva a todos los usuarios al listar (`ListCategories` ahora sincroniza con el catálogo). Retirar: se marca `retired_at` (no se borra), se desactiva en todos los usuarios, `ActivateCategory` la rechaza y las puntuaciones guardadas se conservan. `requireAdmin` compartido (`shared/domain/Actor.ts`); `ForbiddenError` → 403.

- **ADM-01 (propuesto)** — primer corte: `/admin` y `GET /api/admin/users` (lista de usuarios: email, rol, alta, último acceso) solo para `admin`. El rol se lee de la sesión verificada en el servidor; `ListUsers` lo vuelve a comprobar (`ForbiddenError` → 403) y la interfaz (enlace en el `Header`, `AdminRoute`) es solo comodidad. Sin datos de contenido de los usuarios. `SessionContext` expone `rol`.

### Cambiado

- Rendimiento percibido: caché de lecturas con `@tanstack/react-query` (categorías, últimas puntuaciones e historial: volver a una pantalla ya no repite las llamadas), marcar/desmarcar categorías no sensibles es optimista (se deshace si falla; las sensibles muestran un indicador), y `ProtectedRoute` pasa a ruta de diseño para que la sesión se consulte una sola vez y no en cada cambio de pantalla. Al guardar la entrevista, Resultados/Inicio se actualizan al instante. La caché no caduca por tiempo (solo se vuelve a pedir tras una acción que cambie esos datos o al recargar), se vacía al iniciar sesión/registrarse y también cubre el perfil y el panel de administración (usuarios y catálogo).

- Registro (RF-01): tras crear la cuenta el servidor deja la sesión iniciada (`cookieDeSesion` compartida con el login) y el usuario va directo a `/inicio`; si el inicio de sesión fallara, se muestra el mensaje anterior con enlace a `/login`.
- Entrevista (RF-10): categorías en dos columnas (las sensibles aparte, con explicación del consentimiento; "Seleccionar todas" solo afecta a la otra) y aside con el historial de cambios (`GetAssessmentHistory`, `GET /api/assessments/history`: cada guardado con "antes → ahora").

- Entrevista editable: ya no hay que "hacer una entrevista nueva". Muestra las categorías activas con su última puntuación precargada; cambiar una puntuación inserta un registro nuevo (RF-12: nada se sobrescribe); marcar/desmarcar categorías las activa/desactiva (esto cubre la interfaz de desactivación que se había quitado).

- Entrevista (RF-10): las categorías se eligen y activan dentro de la propia entrevista (se elimina `CategoriesPage` y la ruta `/perfil/categorias`; el modal de consentimiento se traslada); icono de ejemplos por pregunta (desplegable en línea, textos ES/EN); los números dejan de colorearse y la respuesta recibe un degradado de fondo suave animado por banda (`BandBackground`, respeta `prefers-reduced-motion`). **Pendiente:** interfaz para desactivar categorías.
- `Home` (`/inicio`): primera vez (sin puntuaciones) → bienvenida con enlace grande a la entrevista; usuario recurrente → panel con tarjetas de resultados (adelanto de RF-14).

- `useSesion` se mueve de `modules/cuentas/ui/` a `shared/ui/` para que `ProtectedLayout` pueda usarlo sin invertir la dirección de dependencia entre `shared` y los módulos.
- Código y nombres de archivo en inglés a partir de ahora (comentarios/docs siguen en español) — aplicado a todo lo tocado en RF-03: `RegistrarUsuario`→`RegisterUser`, `RegistroForm`→`RegisterForm`, `Perfil`→`Profile`, `ConfigurarPerfil`→`UpdateProfile`, `ObtenerPerfil`→`GetProfile`, `LayoutProtegido`→`ProtectedLayout`, `api/registro.ts`→`api/register.ts`, `api/configurar-perfil.ts`→`api/profile.ts` (y, más tarde el 15 sept., toda la carpeta `api/` se reorganiza en subcarpetas — ver más abajo). El resto del código existente (no tocado en este cambio) se renombra cuando se toque, no en un pase retroactivo — ver AGENTS.md.
- `edad` (entero) sustituida por `birthDate` (fecha, selector nativo `<input type="date">`).
- `api/` reorganizado en subcarpetas por capacidad de negocio (`accounts/`, `categories/`, `consent/`), reflejando la estructura de `src/modules/` — Vercel sí soporta rutas anidadas de forma nativa (carpeta → segmento de URL); la duda sobre esto venía de un incidente anterior ya resuelto por otra causa (`SUPABASE_URL` mal configurada, ADR-06 apartado 2), no de un problema real con anidar carpetas. URLs afectadas: `/api/register`→`/api/accounts/register`, `/api/login`→`/api/accounts/login`, `/api/logout`→`/api/accounts/logout`, `/api/sesion`→`/api/accounts/session`, `/api/solicitar-recuperacion`→`/api/accounts/request-password-reset`, `/api/restablecer-password`→`/api/accounts/reset-password`, `/api/profile`→`/api/accounts/profile`, `/api/activate-category`→`/api/categories/activate`, `/api/deactivate-category`→`/api/categories/deactivate`, `/api/grant-consent`→`/api/consent/grant` (`/api/categories` sin cambios).
- Header consolidado: "Perfil" y "Categorías" eran dos enlaces sueltos, ahora es uno solo ("Mi perfil") hacia `AccountPage`, con un menú lateral (cajón fijo en md+, desplegable en móvil) que sustituye a las pestañas: Perfil, Categorías, Entrevista y Resultados (rutas anidadas `/perfil/*`, recargables/enlazables).
- Metodología: se abandonan los sprints semanales por Lean + Kanban con apetito fijo y línea de corte ([00_Metodologia_Lean.md](docs/project-management/00_Metodologia_Lean.md)); el backlog pasa a ser un tablero Kanban. `docs/user-stories/` se mantiene plano (una historia por archivo, sin carpetas por sprint).
- Playwright instalado (`e2e/`, `npm run test:e2e`, `tsconfig.e2e.json`) — primer test cubre solo páginas públicas (no toca `api/`). Automatizar RF-01 (registro/login) queda pendiente de decidir cómo aislar los datos de prueba en Supabase.

### Corregido

- Despliegue en Vercel rechazado por el plan Hobby ("No more than 12 Serverless Functions"): había 16 archivos en `api/`. Los handlers de `accounts/*` y `categories/activate|deactivate` pasan a `src/shared/infrastructure/http/handlers/` y se despachan desde `api/accounts/[action].ts` y `api/categories/[action].ts` con un pequeño `createRouter` (con test); las URLs no cambian. Quedan 9 funciones. `npm run check:api` avisa si se superan 12.

- Despliegue en Vercel fallaba al compilar las funciones de `api/` (TS2591 y TS2835 en `api/categories/index.ts`): Vercel busca el `tsconfig.json` subiendo desde la función y solo encontraba el de la raíz, que no tiene opciones (solo referencias), así que aplicaba su valor por defecto `nodenext` — que exige extensiones en los imports relativos y no localiza los tipos de Node. Se añade `api/tsconfig.json` **autocontenido** (resolución `bundler`, `types: ["node"]`). Un primer intento con `"extends": "../tsconfig.api.json"` no funcionó: Vercel lee el archivo sin resolver `extends`, así que veía un `compilerOptions` vacío y seguía cayendo en `nodenext` (45 errores en todas las funciones). Reproducido en local imitando ese comportamiento y comprobado con la versión autocontenida (0 errores).

- `RegisterUser` no aislaba el guardado del perfil inicial (`updateProfile`) del alta en Supabase Auth: una excepción ahí habría reportado el registro entero como fallido pese a que la cuenta ya existiera. Ahora va en su propio try/catch, sin poder deshacer un registro ya válido.
- Bug real encontrado en pruebas manuales: tras guardar el perfil, el `Header` seguía mostrando el email en vez del nombre recién guardado. `useSesion` (hook independiente, sin forma de invalidarse) se sustituye por `SessionProvider`/`useSession` (contexto de React) — `RutaProtegida` (renombrada `ProtectedRoute`) instala un único contexto por ruta que `ProtectedLayout` y `ProfileForm` comparten, así `ProfileForm` puede pedir un `refresh()` tras guardar.
- Bug real más profundo, mismo síntoma: `ProfileRepository`/`ConsentimientoRepository` en memoria no sobreviven entre funciones serverless distintas de `api/` (cada archivo es una función aislada, sin memoria compartida — ni en producción ni en `vercel dev`). Se adelanta su persistencia real a Supabase (`SupabaseProfileRepository`, `SupabaseConsentimientoRepository`) desde ahora, no en el Sprint 5 como estaba planeado — ver [04_Almacenamiento_Datos.md](docs/architecture-decisions/04_Almacenamiento_Datos.md) apartado 5.1. Esquemas en `supabase/migrations/`.
- `api/accounts/session.ts` devolvía 500 (rompiendo la comprobación de sesión entera) si `getProfile` fallaba por cualquier motivo — p. ej. la tabla `profiles` sin migrar todavía. Aislado en su propio try/catch: un fallo ahí ahora solo significa "sin nombre todavía", nunca "no sé si hay sesión" (mismo criterio que `RegisterUser`).

## [0.1.0] - 2026-09-14

Primera entrega funcional del Ciclo 1 (MVP): Sprint 0 completo + Sprint 1 hasta la fecha (cuentas, navegación e i18n). Ver [01_Backlog_MVP.md](docs/project-management/01_Backlog_MVP.md) para el detalle por sprint.

### Añadido

- Estructura base del proyecto: Monolito Modular con Clean Architecture por módulo (`domain/`/`application`/`infrastructure`/`ui`), Composition Root (`container.ts`), Vitest + alias de módulo ([03_Arquitectura_Software.md](docs/architecture-decisions/03_Arquitectura_Software.md)).
- **RF-01** — registro e inicio de sesión sobre Supabase Auth, vía el puerto `AuthProvider` (`SupabaseAuthProvider` real, `InMemoryAuthProvider` para tests). Sesión en cookie `httpOnly` puesta por `api/login.ts` ([06_Autenticacion.md](docs/architecture-decisions/06_Autenticacion.md)).
- **RF-38** — recuperación de contraseña de extremo a extremo (`SolicitarRecuperacion`/`RestablecerPassword`), sin revelar nunca si un email existe.
- **RF-39** — routing real con React Router: Landing pública, Home protegida (`RutaProtegida` + `useSesion`), `api/sesion.ts` y `api/logout.ts`.
- **RF-30** — lógica de líneas de ayuda en crisis (`obtenerLineasAyudaCrisis`), lista para su colocación visual en una pantalla de ayuda futura.
- **RNF-10** — internacionalización ES/EN con `react-i18next`; todas las pantallas de cuentas traducidas, con selector manual de idioma en el `Header` ([09_Internacionalizacion.md](docs/architecture-decisions/09_Internacionalizacion.md)).
- `Breadcrumbs` y `Header` como componentes de navegación reutilizables en `shared/ui/` ([07_UI.md](docs/architecture-decisions/07_UI.md) apartado 5).
- Material UI como librería de interfaz, con tema explícito en modo claro.
- Observabilidad mínima: logger estructurado en JSON para los endpoints de `api/` ([08_Observabilidad.md](docs/architecture-decisions/08_Observabilidad.md)).

### Cambiado

- Almacenamiento y autenticación: de MongoDB Atlas a Supabase (Postgres + Auth gestionada) — decisión tomada antes de construir ningún adaptador real contra Mongo ([04_Almacenamiento_Datos.md](docs/architecture-decisions/04_Almacenamiento_Datos.md) v2.0).

### Corregido

- UI oscura no intencionada por falta de `ThemeProvider`/`CssBaseline` y `color-scheme: light dark` en conflicto con el tema.
- Fallo real en producción: los alias `@shared/@modules` no se resuelven dentro de `api/*.ts` (Vercel bundlea aparte de Vite) — todo el código alcanzable desde `api/` pasa a imports relativos.
- Tests de React sin limpieza entre casos (`tests/setup.ts` añade `afterEach(cleanup)`).

---

## Historial de cambios (de este archivo)

- **v1.0 (14 sept. 2026)** — se crea `CHANGELOG.md`, con la primera entrada `[0.1.0]` cubriendo todo el trabajo de Sprint 0 (resto) y Sprint 1 hasta la fecha, previo a su primera PR.
