# Historia: las páginas completas de cada categoría (RF-49, Fase 2)

**Referencias:** RF-49 ([páginas y viajes](RF-49-paginas-de-categoria-y-viajes.md), [hitos](RF-49-hitos.md)), RF-48 (calendario), RF-41 y RF-42 (qué ayuda, qué lo pone difícil), RF-04 (consentimiento), RF-05 (exportar y borrar), ADM-04 y ADM-05 (administración), RN-04, RES-09, RD-09, CAT-01.

Un solo documento para todas: lo común una vez y, debajo, un apartado corto por categoría. Cada categoría nueva añade aquí el suyo.

Como persona que se puntúa en una categoría
Quiero que su página me enseñe cómo voy, me dé ideas y guarde lo que me ayuda
Para pasar de mirar la nota a hacer algo

## Lo común a todas

Una página está "completa" cuando está en `completePages.ts`, y necesita sus 12 ideas en `plannedIdeas.json` (un test lo comprueba).

- **Cabecera:** imagen, nota, experiencias y, en el centro, **la canción**. Solo suena al pulsarla, y cada persona puede poner un archivo suyo, que se queda en su navegador (IndexedDB) y la app no recibe.
- **Tu evolución:** la gráfica de esta categoría. Sin notas, no sale.
- **Una idea para…** hoy, el fin de semana o las vacaciones: cuatro por momento, del catálogo curado y sin IA. No salen las que chocan con lo que la persona marcó como difícil, y siempre queda alguna. Se apunta en el calendario con un día ya propuesto, y sale en **Tus próximos planes** (los 3 siguientes de la categoría).
- **Vídeo o imagen a todo lo ancho**, con una frase (`mediaCategoria.frases.<clave>`). El vídeo va sin sonido y en bucle, con botón de pausa, y no arranca solo si se pide menos movimiento. Si la imagen es de IA, se dice.
- **Vídeos y podcasts:** tres de cada por idioma, curados por el autor (migraciones con su lista).
- **Lo que te ayuda y lo que te cuesta**, con **tus sitios y planes favoritos** de esa categoría.
- **De la comunidad**, salvo en las sensibles y en Pareja.
- **Conectado con** (decisión del autor, 20 dic.): 2 o 3 páginas relacionadas, cada una con su motivo (`categories/domain/catalog/connections.json`, textos en `conectado.motivos.<desde>.<hacia>`). Igual para todo el mundo.
- **Las preguntas de una página responden** (decisión del autor, 19 dic.): al guardar «Tu situación» (Pareja), «Tu familia», «Cómo quieres ayudar» o «Tu punto de partida» (Deporte), una línea bajo la pregunta dice qué ha cambiado más abajo y un enlace lleva allí; el bloque se resalta un momento con el color de acento (sin animación con «reducir movimiento»). Lo que sube por la respuesta lleva «Para ti», y la introducción del bloque dice qué va primero. Componentes comunes: `ChoiceFeedback`, `ForYouTag` y `revealSection` en `categories/ui/landing/`. Una pregunta nueva en una página usa lo mismo.
- **Administración → Páginas (ADM-05):** en cualquier página se puede cambiar el vídeo por otro o por una imagen, la frase en cada idioma y la canción. Los archivos van a Supabase Storage, en el depósito público `landing`.

**Favoritos** (tabla `favorites`, migraciones 0036 y 0038): cada uno es de una página (`category_key`). Los sitios y planes van en todas; las personas, solo en Vida social; las prácticas, solo en Espiritualidad. Guardan lo mínimo, son privados, nunca van a la IA y están en la exportación y en el borrado. **En una categoría sensible solo se guarda con ella activa**, que es lo que pide el consentimiento: lo comprueba el servidor (409) y la página invita a activarla. Borrar se puede siempre.

**Sin presión** (RN-04): nada de esto cambia la nota; no hay rachas ni colores de aviso. La única cuenta de días es «Días sin» de Salud, pedida por el autor, y está hecha para no presionar: una recaída resta su día pero no pone a cero lo conseguido. Nunca suenan dos audios a la vez.

## Vida social

- **Contactos:** nombre o apodo (sin apellidos ni teléfonos), cada cuánto apetece verse y "Hemos quedado", que se puede deshacer. "Poner fecha" crea "Quedar con…" en el calendario.
- **Recordatorio en la campana** (`meetingReminders.ts`): una semana antes de cumplirse el tiempo elegido (dos días si es cada semana), solo si no hay un plan con su nombre. Se calcula al abrir la app: no hay correos ni avisos del móvil.
- Canción: "Happy Whistling Ukulele"; vídeo de amigos en un jardín (Mixkit).
- **Tus aficiones** (18 dic.: el ocio entra en Vida social; módulo `hobbies`): 24 aficiones (`hobbies/domain/catalog/hobbies.json`) de casa y de fuera, de leer y los juegos de mesa al coro o el karaoke, sin las de Deporte ni Aventura; tocar un instrumento irá en Formación. Leer por gusto va aquí; los libros para aprender, en Formación. Tarjetas con icono (sin imágenes por ahora), filtros (me gustan, quiero probar, en casa, fuera, con gente) y «Buscar cerca de ti» en Google Maps (un club de lectura, un coro…), que es lo que une el ocio con conocer gente.
- **Me gusta / Quiero probar** (tabla `hobby_marks`, `/api/agenda/hobbies`): una marca por afición, solo la clave. Las peticiones salen en orden, para que dos clics seguidos no se pisen. Privado, fuera de la IA, en la exportación y el borrado.
- La descripción pasa a ser «Amistades, tiempo con otras personas y tus aficiones»; tres ideas (una por momento) y una opción de «Qué te ayuda» («Tener una afición») son de ocio.
- Inspiración (0045): entran Juan Sobrino sobre leer (Aprendemos Juntos), Catherine Price sobre divertirse (TED) y el podcast de Hannah Anda sobre los hobbies; salen Karla Wheelock (ya en Aventura), «drama at work» (ahora es de Trabajo) y Margarita Tarragona.

## Espiritualidad

Es sensible (RGPD, art. 9). Abierta a todas las creencias, siempre que sean legales y con buen fin.

- **Tus momentos de calma:** meditación, yoga, respiración, silencio, naturaleza, agradecer o lo que se escriba, cada cuánto y "Hecho hoy". Sin recordatorios.
- **Medita ahora:** 3, 5, 10 o 20 minutos, con música lenta (la kalimba, no la canción de la página) o en silencio. Tiene una campana al empezar y al terminar, hecha con osciladores, y un círculo para respirar. El tiempo se cuenta por la hora de final, porque en segundo plano el navegador retrasa los temporizadores, y la pantalla se mantiene encendida si se puede. Al acabar, se puede apuntar como hecho hoy. Va sobre una imagen de un rincón para meditar, con un velo oscuro.
- **Para explorar** (`exploreTopics.json`): qué es y cómo suele ser la meditación, el yoga, el kundalini, los templos budistas, los retiros (con cómo elegir uno serio), el reiki y las constelaciones. Informa, no recomienda. El reiki y las constelaciones avisan de que no sustituyen a un médico ni a un psicólogo; el kundalini y los retiros, de que se vaya poco a poco. Un test lo comprueba.
- **Fuera:** la ayahuasca y, por ahora, las religiones y rezar.
- Imagen: un hombre flotando en el universo, con la energía saliendo del pecho (en la cabecera ya hay alguien meditando). Frase: «Solo tú puedes liberar toda tu energía y descubrir de lo que eres capaz.» Canción: "Space Ambience".

## Finanzas

Clave `economia`, no sensible. Lo más importante va lo primero, justo debajo de la cabecera.

- **Tu dinero** (módulo `finances`, tabla `finance_entries`, `/api/agenda/finances` porque no caben más funciones): pestañas de ingresos, gastos, lo que tienes, lo que debes y objetivos de ahorro. Ingresos y gastos, al mes o al año; las deudas, con lo pendiente y una cuota que cuenta como gasto; los objetivos, con lo ahorrado, una fecha y los meses que faltan con lo que queda cada mes. Arriba, el resumen: ingresos, gastos, lo que queda (y el % ahorrado) y el patrimonio neto. Cantidades en céntimos; se escriben en formato español o inglés.
- Solo nombres y cantidades: nunca cuentas bancarias. Privado, fuera de la IA, en la exportación y el borrado. Las recomendaciones (demasiados gastos, pocos ingresos) llegarán como reglas fijas, nunca como consejo financiero ni con IA.
- **Calculadora:** «Si invierto» (inicial, cada mes, años y rendimiento, con interés compuesto mensual) y «Si dejo de pagar» (un gasto de la tabla o el que se escriba). El rendimiento lo elige la persona, con referencias (depósito ~2 %, renta fija ~3 %, bolsa mundial ~7 %), y un aviso de que no es una previsión.
- **Inversiones: qué ofrece el mercado** (el bloque "Para explorar", con su título y su introducción): depósitos, letras del Tesoro, renta fija, fondos indexados, S&P 500, planes de pensiones y criptomonedas (con aviso de riesgo muy alto). Riesgo, liquidez y coste; explica, no recomienda.
- Sin canción (administración puede poner una). Frase: «El dinero no lo es todo, pero decidir a dónde va te da libertad.» Imagen: una pareja pensativa en el despacho de casa, ante una pizarra con sus cuentas (ingresos, gastos y ahorro).

## Formación

Clave `formacion`, no sensible. Los retos van lo primero, justo debajo de la cabecera.

- **Tus retos de aprendizaje** (módulo `learning`, tabla `learning_goals`, `/api/agenda/learning` porque no caben más funciones): qué quieres conseguir, el tipo (idioma, curso, carrera, FP, oposición, certificado, carné o libro para aprender), una fecha límite si se quiere y el estado (pendiente, en marcha, conseguido). Con fecha, los días que faltan; si pasó, se dice sin reproches. Lo conseguido queda debajo con su día, que pone el servidor. Privado, fuera de la IA, en la exportación y el borrado.
- Los carnés (coche, moto, barco…) van aquí, como un reto con examen. Los libros, solo los de aprender: la lectura por gusto no entra. Los exámenes, conferencias o ferias se apuntan en "Tus próximos planes", como cualquier evento; no hay un calendario público.
- **Ideas para formarte:** con la profesión del perfil (RF-46), primero las suyas (al menos dos por profesión) y aparte las que sirven a cualquiera (idiomas, hablar en público, competencias digitales…). Genéricas, sin marcas ni enlaces; catálogo en `learning/domain/catalog/learningSuggestions.json`. Cada una se apunta como reto con un botón. La profesión solo ordena lo que se ve en la pantalla.
- **Caminos para formarte** (el bloque "Para explorar"): carrera, acceso para mayores de 25, 40 y 45, FP, oposiciones, certificados de idiomas, cursos gratis en línea y becas. Duración, coste y requisitos en España; ninguno mejor que otro, y para cualquier edad.
- **Aprender a tocar** (18 dic.): 12 instrumentos y la voz (`learning/domain/catalog/instruments.json`), con lo que cuesta empezar, si se puede practicar en casa sin molestar y lo que hay que gastar; orientativo y sin marcas. Filtros que se suman (fácil para empezar, en casa sin molestar). Cada uno se apunta como reto de tipo instrumento (migración 0048) o busca clases cerca en Google Maps; debajo, consejos para empezar (escuelas municipales de música, alquilar antes de comprar, un poco cada día, tocar con más gente). No guarda nada propio.
- Sin canción. Frase: «No hace falta saberlo todo: basta con aprender algo cada día.» Imagen: una clase en una academia moderna e informal, con madera y plantas, alumnos jóvenes y una profesora ante una pizarra: «¿Cómo aprende una IA?».

## Deporte

Clave `deporte`, no sensible. Encontrar un deporte va lo primero, antes de los hitos (que ya tenía). El caso que lo inspiró: 38 años, sin rutina, le suele doler la espalda y no sabe qué elegir.

- **Tu punto de partida** (módulo `sport`, tabla `sport_profiles`, `/api/agenda/sport` porque no caben más funciones): si hace deporte (nada, de vez en cuando, con rutina), cuántos días podría (1, 2, 3 o más), en grupo o por su cuenta, y qué busca (algo suave que cuide espalda y articulaciones, moderado, intenso). Son preferencias, no datos de salud: nunca se pregunta por una dolencia ni por una discapacidad. Privado, fuera de la IA, en la exportación y el borrado.
- **Encuentra tu deporte:** 35 deportes (`sport/domain/catalog/sports.json`) con su icono, en grupo o individual, impacto, dónde se practica, si hay versión adaptada y cómo empezar sin agobio. Ordenados por las respuestas y la edad del perfil (desde los 55, primero lo de bajo impacto), **sin quitar ninguno**; los tres primeros, "Encaja con lo que buscas". Filtros: en grupo, por tu cuenta, en el agua, al aire libre, en casa y deporte adaptado (cualquiera puede pulsarlo; no se pregunta a nadie si tiene una discapacidad).
- Nunca un consejo médico: un aviso neutro para quien tenga dolor, una lesión o lleve tiempo sin moverse. Sin rachas, calorías ni peso; "cualquier movimiento cuenta".
- Testimonios reales, no inventados: vídeos de gente que empezó tarde o sin ganas, y lo que comparten otras personas en la comunidad.
- Canción con energía: "House I Aquabeat" (FreePD, CC0). Frase: «No tienes que ser rápido ni fuerte: solo empezar.» Vídeo: una clase de estiramientos en grupo (Pexels, uso comercial sin atribución), en bucle y sin sonido.

## Aventura

Clave `aventura`, no sensible. Ya tenía el mapa de viajes y los retos superados; entre los dos va un bloque nuevo.

- **Experiencias para probar** (módulo `adventure`): 36 actividades (`adventure/domain/catalog/activities.json`) de aire, agua, tierra y nieve, del paseo en globo al paracaidismo, con lo que suele emocionar, la edad mínima habitual y un precio orientativo. Sin caza: es matar animales y exige licencias; el tiro deportivo sí, con monitor y en un club. Un masonry (2, 3 o 4 columnas, sin hueco; estilos en `skin.css`, clases `mlm-activity…`) con miniaturas generadas con IA por el autor (tres láminas de ChatGPT, recortadas y revisadas: se tapó una pegatina en la balsa y la diana con silueta pasó a ser redonda). Filtros: por medio, tranquilas, con adrenalina y «Quiero probarlas».
- **La ventana de cada una:** qué es, qué necesitas, qué mirar antes de reservar (titulación, seguro, opiniones, mal tiempo) y «Buscar cerca de ti» en Google Maps. **Sin empresas concretas**: no las conocemos, caducan y cada persona vive en un sitio. Un aviso neutro: la edad y el precio son orientativos, y ante dudas de salud, un profesional.
- **Quiero probarlo** (tabla `adventure_wishes`, `/api/agenda/adventure` porque no caben más funciones): solo la clave de la actividad. Destaca la tarjeta y tiene su filtro. Privado, fuera de la IA, en la exportación y el borrado. **Lo he hecho** la apunta en «Retos superados» con el mes actual.
- Canción con misterio y ritmo: "Expedition" (FreePD, CC0). Frase: «No hace falta ir lejos: basta con hacer algo por primera vez.» Vídeo: un grupo haciendo rafting en un río (Pexels), en bucle y sin sonido.

## Pareja

Clave `pareja`, **sensible** desde el 18 dic. (incluye la intimidad, también para quien no tiene pareja). Las dos fases, hechas el 18 dic.

- **Tu situación** (módulo `relationship`, tabla `relationship_profiles`, `/api/agenda/relationship`): sin pareja, con pareja o prefiero no decirlo y, con pareja, los años juntos en un control deslizante (se guarda el año en que empezasteis: la cuenta avanza sola). **Se guarda en Pareja, no en Mi perfil** (decisión del autor): así solo se guarda con el consentimiento de la categoría; el servidor lo comprueba (`checkStorable`, compartido con los favoritos). Sin activarla, se puede elegir y ver el contenido, pero no se guarda. Nunca el género de la pareja ni la orientación. Privado, fuera de la IA, en la exportación y el borrado.
- **Lo que se ve:** sin responder, la pregunta; con pareja, sus bloques; sin pareja, los suyos; «prefiero no decirlo», todos. Las ideas por momento llevan `audience` (`single` o `partnered`): 12 para cada situación.
- **Con pareja:** planes por etapa (menos de 2 años, de 2 a 6, de 7 a 19, 20 o más; se pueden mirar las demás), cuidar la relación y terapia de pareja, con un aviso fijo para todo el mundo: **si hay violencia, la terapia de pareja no es el camino**; el 016 y el 112. No detecta ni pregunta nada (RES-09).
- **Sin pareja:** conocer gente, con **apps de citas nombradas** (Tinder, Facebook Parejas, Bumble, Hinge, Meetic; decisión del autor: son conocidas por casi todo el mundo) y un aviso de que la app no tiene relación con ellas; citas rápidas y viajes para solteros con búsqueda en Maps; aficiones en grupo (enlace a Vida social). Una guía para quedar con seguridad (nunca enviar dinero), estar bien sin pareja y después de una ruptura.
- «Qué te ayuda»: salen «Planes nuevos» y «Rutinas compartidas» (se solapaban con «Tiempo de calidad juntos») y entran tres que sirven sin pareja; la 0046 las quita de quien las tuviera marcadas.
- **Intimidad, para todo el mundo** (fase 2): deseo y rutina, hablar de lo que te gusta, conocer tu cuerpo, consentimiento, salud sexual y sexología, con búsquedas en Maps de sexología y de un centro de salud sexual. Solo informa: no pregunta ni guarda nada.
- **Inspiración** (migración 0047): 3 vídeos y 3 podcasts por idioma que mezclan pareja, sin pareja y ruptura, porque la tabla de vídeos no sabe la situación. Vídeo de un pícnic al atardecer (Mixkit, licencia gratuita) y canción «Romantic Inspiration» (FreePD, CC0).
- Las 5 recomendaciones de `recomendaciones.plantillas.pareja` sirven con y sin pareja.
- En «Tu situación», la etapa es un enlace que baja a sus planes; los planes siguen al control deslizante.
- Contenido como datos: `relationship/domain/catalog/content.json`; textos en `relacion.*`.

## Familia

Clave `familia`, no sensible. Familia es muy amplia (padres, abuelos, hijos, hermanos, primos; familias reconstituidas, monoparentales, a distancia o elegidas) y cambia con la cultura y la religión: la página no pregunta cómo es la de cada uno. Fases 1 y 2 hechas el 18 dic.; la imagen, el 20 dic.

- **Tu familia** (módulo `family`, tabla `family_profiles`, `/api/agenda/family`): si hay hijos o hijas (sí, no o prefiero no decirlo), sus edades por tramos (de 0 a 3, de 4 a 12, adolescentes, mayores de edad) y si hay mascotas (perro, gato, otra). **Solo lo que cambia los planes** (decisión del autor): nunca nombres, fechas de nacimiento ni la forma de la familia. Privado, fuera de la IA, en la exportación y el borrado. Con hijos, las ideas por momento son las de `audience: "withKids"`; sin hijos, las de `"adults"`.
- **Planes en familia:** los propios (`family/domain/catalog/familyPlans.json`) y los de otros catálogos que también encajan. Filtros: con peques, entre adultos, en casa, fuera, a distancia. Con hijos, primero lo de peques; sin hijos, primero lo de adultos; nunca se esconde ninguno. Solo los que tienen un sitio que buscar llevan su búsqueda en Maps.
- **Planes compartidos entre categorías** (decisión del autor, 18 dic.): cada plan se escribe **una vez**, en el catálogo donde nace, con `alsoIn` (las otras páginas donde se ve). La marca se guarda en su origen y se ve igual en todas: la sala de escape vive en Aventura y sale también en Vida social y en Familia; marcarla con «Quiero probarlo» en una la marca en las tres. «Lo he hecho» se queda en Aventura. Familia toma de las aficiones los juegos de mesa, los puzles, cocinar, las manualidades, el cine y los museos, y de Aventura el senderismo y mirar las estrellas.
- **Familias de muchas formas:** reconstituidas, crianza compartida (con enlace a Pareja), monoparentales, a distancia, la familia elegida y cuidar de los mayores. Mediación y terapia familiar con búsqueda en Maps, y un aviso fijo de violencia para todo el mundo: el 016, el 112 y ANAR (900 20 20 10). No detecta ni pregunta nada (RES-09).
- **Los momentos del año:** por tipo y no por religión (vacaciones, puentes, las grandes fiestas «que celebréis», las del pueblo o el barrio, cumpleaños), y «cuando las fiestas cuestan» (un duelo, un conflicto, la familia lejos o pasarlas sin compañía).
- **Las mascotas, también familia:** para todo el mundo (también para quien piensa en adoptar); con mascotas en casa, el bloque sube. Planes con ella, adoptar (con enlace a Voluntariado), quién la cuida en vacaciones, lo básico (sin citar leyes concretas, que cambian por zona) y la despedida.
- **Fechas importantes** (fase 2; tabla `important_dates`, `/api/agenda/dates`): cumpleaños, aniversarios, un día para recordar a alguien, el de una mascota. Solo día y mes, nunca el año, y un título privado que puede ser de otra persona: lo mínimo. La lista va de la más próxima a la más lejana. **La campana avisa** desde una semana antes hasta el mismo día, cada año (decisión del autor: como las redes sociales); un 29 de febrero, el 28 en los años no bisiestos.
- **Canción:** «Morning Snowflake» todo el año y «We Wish You a Merry Christmas» del 1 de diciembre al 6 de enero (FreePD, CC0; decisión del autor). No navideña todo el año: Familia no da más peso a una fiesta que a otra, y a quien lo pasa mal en esas fechas le pesa.
- **Imagen:** una mesa vista desde arriba con manos de distintas edades, sin caras, para que cualquiera se vea en ella; con hijos, con alguna mano pequeña y un juego de mesa; sin hijos pero con mascotas, con un perro; si no (o sin responder), solo adultos. Cambia en cuanto se responde (`familyMedia`, en `categoryMedia.ts`). Las tres, generadas por el autor con ChatGPT; la de solo adultos es la del perro, recortada por debajo de él.
- Inspiración (migración 0051): 3 vídeos y 3 podcasts por idioma sobre hijos, padres y mayores, hermanos y la familia en general. Las recomendaciones de Familia ya servían para cualquier familia.
- Contenido como datos: `family/domain/catalog/content.json`; textos en `familia.*`.

## Voluntariado

Clave `voluntariado`, no sensible. La página se centra en lo que quiere hacer cada persona, no en normas ni en política (decisión del autor, 19 dic.). Fases 1 y 2 hechas el 19 dic.

- **Cómo quieres ayudar** (módulo `volunteering`, tabla `volunteer_profiles`, `/api/agenda/volunteering`): las causas que te mueven (mayores, infancia, animales, naturaleza, personas sin hogar, salud, personas migrantes y refugiadas, educación) y si prefieres ayudar con tiempo, con dinero o con las dos cosas. **Nunca el nombre de una ONG:** pertenecer a una puede revelar creencias o ideas políticas. Privado, fuera de la IA, en la exportación y el borrado. Con dinero, «Cómo elegir una ONG» y «Donar» suben antes que las ideas.
- **Ideas para ayudar** (`volunteering/domain/catalog/helpIdeas.json`): 18 cosas que se pueden hacer de verdad, con su búsqueda en Maps. Primero las de las causas marcadas; nunca se esconde ninguna. Filtros: una vez, con regularidad, con peques, desde casa y, del 15 de noviembre al 6 de enero, «Estas fiestas», con el aviso de que en Navidad los comedores sociales suelen estar completos (el caso que motivó el bloque: buscar algo solidario para Nochebuena y no encontrar nada).
- **Dónde encontrar voluntariados:** Hacesfalta.org, el Cuerpo Europeo de Solidaridad, Idealist (que absorbió VolunteerMatch) y Worldpackers, explicado tal cual es: intercambio de trabajo por alojamiento, con cuota anual. Do-it se descartó: su dominio lleva hoy a una web de apuestas.
- **Antes de ayudar:** el altruismo (por los demás, no para que te vean; decisión del autor), pedir permiso antes de una foto y el «volunturismo» en orfanatos.
- **Cómo elegir una ONG:** sin recomendar ninguna; qué mirar y dónde comprobarlo (Fundación Lealtad, Charity Navigator, GiveWell). Solo nombra, como ejemplos, organizaciones muy transversales; ninguna polarizada.
- **Donar:** puntual, socio, apadrinar (hoy, casi siempre a la comunidad), cosas y lo que se desgrava en España (80 % de los primeros 250 €, 40 % del resto, 45 % con dos años donando a la misma; comprobado el 19 dic. de 2026).
- **Tu huella** (fase 2; tabla `footprints`, `/api/agenda/footprint`): 18 hábitos (`volunteering/domain/catalog/habits.json`) en cinco áreas (residuos, transporte, energía en casa, comida, agua), cada uno «Ya lo hago» o «Quiero empezar». **Sin puntuación ni comparaciones** (decisión del autor): solo cuántos de cada. Privado, fuera de la IA, en la exportación y el borrado.
- **Tu casa y tu coche** (fase 2): la letra del certificado energético (A–G o «No lo sé») con un consejo según la letra y las ayudas del IDAE; la etiqueta de la DGT (0, ECO, C, B, sin etiqueta, «No lo sé», «No tengo coche») con lo que significa, la consulta de la DGT y una búsqueda de la zona de bajas emisiones de cada ciudad. Nunca la matrícula ni la dirección; las reglas de cada ciudad no se guardan (cambian cada año).
- **Lo que te puede afectar** (fase 2): la directiva europea de edificios (no obliga a cada vivienda a una letra ni a reformarse en 2030; obliga a cada país a bajar el consumo medio de sus viviendas), las zonas de bajas emisiones y la devolución de envases. **Revisado a mano** (dic. 2026), con su fuente oficial: sin noticias en directo, que traerían titulares y política sin revisar (decisión del autor).
- Frase: «Se ayuda por los demás, no para que te vean.» Vídeo: voluntarios limpiando la orilla de un río (Mixkit 33076), en bucle y sin sonido. Canción: «Rain» (FreePD, CC0).
- Inspiración (migración 0053): 3 vídeos y 3 podcasts por idioma sobre altruismo, empezar a ayudar y las personas sin hogar. Ninguno patrocinado (se descartó uno con patrocinador).
- Contenido como datos: `volunteering/domain/catalog/content.json`; textos en `voluntariado.*`.

## Tecnología

Clave `tecnologia`, no sensible. La IA es el corazón de la página y de la app (decisión del autor, 20 dic.). Fases 1 (la IA) y 2 (lo práctico) hechas el 20 dic. Sin canción (decisión del autor).

- **La IA, para ti** (módulo `technology`, solo interfaz): una pestaña por cada página de categoría (`technology/domain/catalog/aiAreas.json`), con tres usos, un prompt para copiar (con lo que se cambia entre corchetes) y «Lo que no le pides». En Salud, Pareja y Espiritualidad (`careful`), además, que una IA no es un profesional, con enlace a las líneas de ayuda. **Contenido escrito por una persona:** la página no llama a ninguna IA ni gasta saldo (RD-09).
- **La IA en tu trabajo:** sale de la profesión de «Mi perfil» (RF-46), la misma que usa Formación; no se guarda nada nuevo. Las 23 profesiones, en 11 grupos (`aiWork.json`); con «Otra» o sin profesión, un enlace al perfil.
- **Lo que nunca le das a una IA:** contraseñas, documentos de identidad y cuentas, informes médicos con tu nombre, datos de otras personas, documentos de tu empresa y dónde estás.
- **Cómo usa la IA MyLifeMirror:** lo mismo que la política de privacidad, en corto, con el enlace para activarla o apagarla.
- **En todas las demás páginas,** una línea «Una IA también te puede ayudar aquí», que lleva a su pestaña (`/categorias/tecnologia#ia-<clave>`): la pestaña se abre y la página baja hasta ella.
- La informática como estudio se queda en Formación.
- **Tu móvil y tu ordenador** (fase 2, `technology/domain/catalog/everyday.json`): que te sirva (tiempo de uso, notificaciones, escala de grises, fuera del dormitorio), que esté seguro (verificación en dos pasos, gestor de contraseñas, actualizaciones, estafas; con el 017 de INCIBE, gratuito y confidencial, y la comprobación de filtraciones de Have I Been Pwned) y que esté en orden (copias, regla 3-2-1, limpieza y un contacto de confianza para tus cuentas). Sin marcas: solo iPhone y Android, para decir dónde está cada ajuste.
- **Tu casa conectada** (fase 2): lo que suele merecer la pena (consumo, termostato, fugas, ayudas para mayores y la teleasistencia) y lo que conviene pensarse (cámaras y micrófonos, contraseña de fábrica, Matter, que funcione sin internet). Enlaza con «Tu huella» de Voluntariado.
- **Robots y lo que viene** (fase 2): los que ya hay alrededor y cómo empezar (kits, simuladores, clubes, competiciones escolares), con búsquedas en Maps.
- Frase: «La tecnología, a tu servicio; no al revés.» Vídeo: unos niños probando una mano robótica de cartón (Mixkit 23120), en bucle y sin sonido.
- Inspiración (migración 0055): 3 vídeos y 3 podcasts por idioma sobre usar la IA sin dejar de pensar, su futuro y el móvil, y uno simpático en los dos idiomas: robots bailando («Do You Love Me?», sin diálogo; del canal de la empresa que los fabrica, elegido por el autor). Ninguno patrocinado.

## Salud

Clave `salud`, **sensible** (datos de salud, RGPD art. 9): lo que se guarda pide tenerla activa, con consentimiento. Sin consejos médicos ni dietas: buenos hábitos con fuentes oficiales y a quién acudir (decisión del autor, 20 dic.). Fases 1 y 2 hechas el 20 dic.

- **Tus hábitos** (módulo `health`, `health/domain/catalog/habits.json`): «Lo que ya haces bien» (9) y «Lo que te gustaría cambiar» (10: tabaco, alcohol, otras drogas, juego, pantallas, picar, azúcar, cafeína, sedentarismo, dormir poco), de una lista: sin texto libre ni puntuación. Para cada cosa que se quiere cambiar, «Cómo empezar»: un primer paso, quién ayuda y, si hay, el enlace oficial (Alcohólicos Anónimos, Fad con su teléfono, RGIAJ, Ministerio de Sanidad). La app no deduce nada de lo marcado (RES-09). Sin activar Salud se puede marcar y ver cómo empezar, pero no se guarda (como en Pareja).
- **Tu ritual para dormir:** hasta 8 pasos con su hora, ordenados como una noche (de 22:00 a 00:15, no al revés), un ejemplo para empezar (el del autor: 22:00 leer y apagar el móvil, 22:30 ducha, 23:00 meditar, 23:30 a la cama), consejos de sueño y «si el insomnio dura semanas, consulta». Se guarda al pulsar Guardar.
- **Lo básico:** comer, moverse, descansar y sin tabaco ni alcohol, con la OMS y el Ministerio de Sanidad. Sin dietas; respeta cultura y creencias.
- **Quién te puede ayudar,** siempre a la vista e igual para todo el mundo: médico de cabecera, dietista-nutricionista, fisioterapeuta, psicología sanitaria, farmacia y servicios de adicciones, con búsqueda en Maps, y el enlace a las líneas de ayuda de `/ayuda`.
- Datos (migración 0056): `health_habits` y `sleep_rituals`, privados (RLS sin políticas), nunca a la IA; en la exportación y el borrado de datos.
- **Días sin** (fase 2, migración 0057, tabla `habit_counters`): un contador por cada hábito que se quiere dejar, con la fecha de inicio y, en los que cuestan dinero (`money` en el catálogo), lo que se gastaba al día. «Hoy he recaído» resta ese día y cuenta desde ahí, sin borrar el total ni lo ahorrado. El resumen lo calcula la interfaz con la fecha de la persona; el servidor admite un día de margen por la zona horaria.
- **Respira:** uno, dos o tres minutos con el círculo de «Medita ahora» (`BreathingCircle`, compartido), sin música ni campana. No guarda nada.
- **La naturaleza es salud,** con el paso a Aventura; **Otras terapias, con evidencia** (yoga, taichí, mindfulness, masaje y acupuntura, con las fichas del NCCIH), siempre como complemento, y fuera las pseudoterapias (homeopatía, reiki, bioneuroemoción), con enlace a #CoNPrueba; **Salud a tu manera:** movilidad reducida, enfermedad crónica, cultura y creencias, y el ritmo de cada cual, sin preguntar nada.
- Página completa (fase 2): 12 ideas, frase «Cuidarte hoy es el regalo que te haces mañana.», vídeo de una persona respirando hondo en un bosque con sol (Mixkit 46062, 8 s, en bucle y sin sonido) y canción «Adding the Sun» (Kevin MacLeod, FreePD, dominio público).
- Inspiración (migración 0058): 3 vídeos y 3 podcasts por idioma sobre dormir mejor, cambiar hábitos, comer y moverse, y salud mental, de médicos, divulgadores y charlas TED, elegidos por el autor. Ninguno marcado como promoción pagada.

## Trabajo

Clave `trabajo`, no sensible: se guarda sin activar la categoría. Nunca la empresa ni el sueldo (decisiones del autor, 20 dic.). Fases 1 y 2 hechas el 20 dic.

- **Tu situación** (módulo `work`): por cuenta ajena, autónomo/a, buscando trabajo, estudiando, cuidando de alguien o jubilado/a, de una lista. Decide la variante de cada bloque (con trabajo o sin él; sin responder, como con trabajo) y el orden (`workBlockOrder`): buscando o estudiando, buscar trabajo primero; con trabajo, buscar al final; cuidando, cuidarse primero; jubilado/a, sin buscar trabajo ni derechos.
- **Buscar trabajo** (con trabajo, «¿Pensando en cambiar?»): dónde buscar (SEPE), currículum, entrevista, contactos y la IA, que lleva a su pestaña de Tecnología.
- **Equilibrio y desconexión** (con trabajo: derecho a desconectar, art. 88 de la LOPDGDD; pausas; decir que no; el camino al trabajo) o **Cuidarte en esta etapa** (sin trabajo: rutina, moverse, no aislarse, tratarse bien).
- **Tus derechos,** con fuentes oficiales de España (`work/domain/catalog/content.json`): con trabajo, contrato y convenio, nómina, horas extra y acoso, con la Inspección de Trabajo; autónomos, la Seguridad Social; sin trabajo, prestación, formación gratuita e inscribirse en el SEPE.
- **¿Dónde te ves?:** a 5, 10 y 20 años, hacia dónde (igual, crecer, otra cosa, algo propio, trabajar menos, no lo sé) y una nota de hasta 120 caracteres; con cada dirección, un consejo para empezar. Se guarda al pulsar Guardar.
- **Tu trabajo soñado** (`dreamJobs.json`, 19 sueños): con cada uno, tres pasos pequeños para acercarse, cada uno en otra página de la app (diplomático/a: un curso de relaciones internacionales, visitar las instituciones europeas, una ONG de cooperación). Curados, nunca texto de la IA.
- Datos (migración 0059, tabla `work_profiles`): privados (RLS sin políticas), nunca a la IA; en la exportación y el borrado de datos.
- **Crecer o cambiar** (fase 2): con trabajo, la formación que paga la empresa (FUNDAE) y el permiso individual de formación (hasta 200 horas al año, si la empresa lo autoriza); sin trabajo, capitalizar el paro; para todo el mundo, acreditar la experiencia (TodoFP), probar antes de saltar, los Puntos de Atención al Emprendedor y alguien que te oriente. Sube después de buscar trabajo a quien busca o estudia; no sale a quien está jubilado/a.
- Página completa (fase 2): 12 ideas, frase «Tu trabajo es una parte de tu vida, no toda tu vida.» y vídeo de una persona que cierra el portátil junto a un río y se queda (Mixkit 16996, del segundo 30 al 39, en bucle y sin sonido) y canción «One Step Closer» (Rafael Krux, FreePD, dominio público).
- Inspiración (migración 0060): 3 vídeos y 3 podcasts por idioma sobre elegir qué estudiar, buscar trabajo, reinventarse, el equilibrio con la vida y cambiar de carrera, de divulgadores, psicólogos y charlas TED, elegidos por el autor. Ninguno marcado como promoción pagada.

## Criterios de aceptación

1. Given una idea para el fin de semana
   When se apunta en el calendario
   Then sale en "Tus próximos planes", el sábado
2. Given la canción de la app
   When la persona elige un archivo de audio suyo
   Then suena el suyo, también al recargar, y nada se envía al servidor
3. Given una cuenta de administración que sube una imagen para la página
   When otra persona la abre
   Then ve la imagen en lugar del vídeo; y si no es administración, cambiarla da 403
4. Given un favorito de otra cuenta
   When se intenta cambiar o borrar
   Then 404, y no cambia
5. Given favoritos guardados
   When la persona exporta sus datos o borra su cuenta
   Then salen en la exportación, con su categoría, y se borran
6. Given "Marta", cada mes, sin verse desde hace 23 días y sin ningún plan con su nombre
   When se abre la app
   Then la campana propone quedar; con una fecha puesta, no avisa
7. Given Espiritualidad sin activar
   When se intenta guardar un momento de calma
   Then el servidor responde 409 y la página invita a activarla; activada, "Hecho hoy" sigue al recargar
8. Given una meditación de 3 minutos
   When se acaba el tiempo
   Then para la música, suena la campana y se puede apuntar como hecha hoy
9. Given un sueldo de 2.000 € al mes y un gasto de 600 € al año
   When se abre Tu dinero, también tras recargar
   Then queda 1.950 € al mes (el 98 %), y en la calculadora ese gasto da 600 € al año
10. Given una fila de Tu dinero de otra cuenta
    When se intenta cambiar o borrar
    Then 404, y no cambia
11. Given un reto «Sacarme el B2 de inglés» y la idea «Primeros auxilios» apuntada como reto
    When se marca «Primeros auxilios» como conseguido y se recarga
    Then los dos siguen, y el segundo está en «Lo que ya has conseguido» con su día
12. Given la profesión «Sanidad» en el perfil
    When se abre Formación
    Then las ideas para Sanidad salen antes que las de cualquiera; sin profesión, solo las de cualquiera y un enlace a Mi perfil
13. Given 38 años, sin rutina y buscando algo suave
    When se guarda el punto de partida, también tras recargar
    Then la natación sale la primera, con "Encaja con lo que buscas", y el rugby sigue en la lista
14. Given 65 años en el perfil y sin responder
    When se abre Deporte
    Then la natación y el senderismo salen antes que el rugby o el entrenamiento de alta intensidad
15. Given el rafting marcado con «Quiero probarlo»
    When se recarga y se pulsa el filtro «Quiero probarlas»
    Then sale solo el rafting; y «Lo he hecho» lo apunta en «Retos superados»
16. Given una clave que no está en el catálogo (por ejemplo, «hunting»)
    When se intenta guardar
    Then el servidor la rechaza
17. Given «Leer» marcada con «Me gusta» y cambiada después a «Quiero probar»
    When se recarga y se pulsa el filtro «Quiero probar»
    Then sale solo «Leer», con «Quiero probar» marcado; y su enlace busca «club de lectura» en Google Maps
18. Given Pareja sin activar
    When se elige «Sin pareja»
    Then se ven los bloques de sin pareja (con Tinder enlazado a su web) y no los de con pareja, y el servidor no guarda nada (409)
19. Given Pareja activada con su consentimiento, «Con pareja» y diez años juntos
    When se recarga
    Then sigue elegido, con «10 años», un enlace a los planes de «Renovar», esa etapa elegida en ellos, el aviso de violencia con el 016 y el bloque de intimidad, que se ve también sin pareja
20. Given la página de Formación
    When se marcan «Fácil para empezar» y «En casa sin molestar» y se apunta el teclado como reto
    Then solo queda «Piano o teclado», con su búsqueda de clases en Maps, y «Aprender a tocar el piano» sigue en tus retos tras recargar
21. Given la página de Familia
    When se responde «Sí», «De 4 a 12» y «Perro» y se recarga
    Then siguen marcados, y el aviso de violencia llama a ANAR (900 20 20 10)
22. Given la sala de escape marcada con «Quiero probarlo» desde los planes de Familia
    When se abre Vida social y se filtran las aficiones por «Quiero probar»
    Then la sala de escape sale marcada: es la misma marca, guardada en Aventura
23. Given un cumpleaños apuntado para hoy en «Fechas importantes»
    When se recarga y se abre la campana
    Then la fecha sigue en la lista con «Hoy» y la campana dice «Cumpleaños: «Abuela», hoy.»
24. Given la página de Voluntariado
    When se marcan «Animales» y «Con dinero» y se recarga
    Then siguen marcados, la primera idea es «Pasear perros de una protectora» y «Cómo elegir una ONG» va antes que las ideas
25. Given la página de Voluntariado
    When se marca «Ya lo hago» en «Usar el transporte público», la letra G y la etiqueta B, y se recarga
    Then siguen marcadas, pone «Ya haces 1» y salen los consejos de la casa y del coche
26. Given la página de Voluntariado
    When se marca la causa «Animales»
    Then bajo la pregunta pone «Guardado. Las ideas para ayudar empiezan ahora por Animales.», «Ver las ideas» lleva al bloque y sus tarjetas de animales llevan «Para ti»
27. Given la página de Finanzas
    When se pulsa «Verlo en Tecnología»
    Then se abre Tecnología con la pestaña Finanzas de «La IA, para ti» seleccionada, y «Copiar» copia su prompt
28. Given la profesión «Sanidad» en «Mi perfil»
    When se abre Tecnología
    Then «La IA, para ti» empieza por «La IA en tu trabajo: Sanidad», con «Para ti»
29. Given la página de Tecnología
    When se baja hasta «Tu móvil y tu ordenador»
    Then «Que esté seguro» enlaza al 017 de INCIBE
30. Given Salud sin activar
    When se marca «Fumar o vapear»
    Then sale cómo empezar, con «Médico de cabecera, Farmacia», pero no se guarda (el servidor responde 409) y la página pide activarla
31. Given Salud activa
    When se marcan «Caminar a diario» y «Beber alcohol», se usa el ejemplo de ritual, se guarda y se recarga
    Then siguen marcados, «Cómo empezar» enlaza a Alcohólicos Anónimos y el ritual empieza a las 22:00
32. Given Salud activa y un contador «Sin alcohol» empezado hace 10 días con 5 € al día
    When se pulsa «Hoy he recaído» y se recarga
    Then pone 9 días sin (no vuelve a cero) y 0 días desde la última recaída
33. Given cualquier página de categoría
    When se baja hasta «Conectado con»
    Then enlaza con sus páginas relacionadas (en Salud, Deporte, Aventura y Espiritualidad), cada una con su motivo
34. Given la página de Trabajo sin responder
    When se elige «Busco trabajo»
    Then «Buscar trabajo» sube por encima de «Cuidarte en esta etapa», «Tus derechos» enseña la prestación, no la nómina, y «Crecer o cambiar», capitalizar el paro, no la formación que paga la empresa
35. Given la página de Trabajo
    When se elige «En otra cosa» a 5 años con una nota, se guarda, se elige «Diplomático/a» y se recarga
    Then sigue todo marcado, con la nota y los tres pasos hacia el sueño, cada uno con su página
