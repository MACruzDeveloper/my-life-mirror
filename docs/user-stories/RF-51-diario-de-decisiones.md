# Historia: Diario de decisiones (RF-51)

**Nivel:** 2 — Spec Anchored ([10_Enfoque_SDD.md](../requirements-analysis/10_Enfoque_SDD.md))
**Referencias:** RF-51 (Could), RF-44 (diario de experiencias), RF-48 (eventos y revisión de la nota), UX-10 (avisos), RF-05 (exportar y borrar), RES-09, RN-04 ("un espejo, no un examen"), propuesta del 16 dic. y decisiones del autor del 27 dic.

Como persona que toma decisiones, grandes o pequeñas
Quiero apuntarlas y, pasado un tiempo, revisar cómo salieron
Para aprender a distinguir una buena decisión de un buen resultado

## Contexto

Que algo saliera bien no significa que se decidiera bien, ni al revés (el «resultismo», Annie Duke, *Thinking in Bets*). Por eso la revisión hace dos preguntas por separado: «¿cómo salió?» y «¿lo volverías a decidir igual con lo que sabías entonces?». Una decisión puede ser muy íntima o muy cotidiana (ir a un evento, apuntarse a un curso, cambiar de trabajo): el tono es cercano, con algo de humor en las opciones.

## Alcance

- **Apuntar una decisión**, con preguntas cerradas salvo el título:
  - **Título:** texto libre y privado (hasta 120 caracteres). Nunca va a la IA ni se comparte.
  - **Fecha** en que se decidió (hoy, por defecto; nunca del futuro).
  - **Categoría**, opcional: una de las suyas.
  - **¿Qué o a quién tuviste en cuenta?**, varias a la vez, opcional: padres, pareja, familia, amigos, profesores, mentores, un profesional, redes sociales, datos o información, meditándolo, la intuición, nadie, y algunas con humor (a cara o cruz con una moneda, lo consulté con la almohada, lo decidió el horóscopo).
  - **¿Cómo decidiste?**, una, opcional: con calma, con prisa, con miedo, con ilusión, con presión, con dudas, sin pensarlo mucho, porque tocaba.
  - **¿Había alternativas?**, opcional: sí, no, no lo pensé.
  - **¿Cuándo la revisas?**: mañana, en una semana, en un mes, en 3 meses, en 6 meses, en un año o una fecha elegida (por ejemplo, el día después de un examen). Si no se elige, en un mes.
- **Las listas de opciones** son contenido curado (CAT-01): claves en `decisions/domain/catalog/decisionOptions.json`, textos en las traducciones. Un test avisa si se edita mal.
- **La revisión**, desde el día elegido:
  - **¿Cómo salió?** Bien, regular, mal o «aún no se sabe» (entonces se vuelve a preguntar en un mes y no se guarda nada más).
  - **¿Lo volverías a decidir igual, con lo que sabías entonces?** Sí, no, no lo sé.
  - Una frase que describe, sin juzgar, lo que dicen las dos respuestas juntas (por ejemplo: «Salió mal, pero lo repetirías: se puede decidir bien y que salga mal»).
  - Si la decisión tiene categoría, un enlace para mirar su nota. La nota nunca cambia sola (como tras un evento, RF-48).
  - Se puede cambiar la revisión más tarde. La decisión en sí no se edita: se borra y se apunta otra.
- **Dónde se ve:** en **Resultados** (Mi perfil), el apartado «Tus decisiones»: el formulario, las que esperan revisión primero y las revisadas después, con su fecha.
- **Para que se descubra:**
  - **Avisos de la cabecera:** «¿Cómo salió «título»?» desde el día de la revisión, hasta que se revisa.
  - **Calendario:** el día de revisión de cada decisión pendiente, junto a los eventos y las ideas con fecha.
  - **Inicio:** una línea que invita a apuntar una decisión o, si hay alguna esperando, cuántas. Va al final, junto al enlace a Resultados: arriba empujaría la página al llegar (CLS), y las pendientes ya avisan en la cabecera.
  - **Página de la categoría:** en «Próximos planes», la revisión de las decisiones de esa categoría y un enlace a ellas.
  - Todos llevan a `/perfil/resultados#decisiones`, que baja hasta el apartado.
- **Borrar** una decisión, con confirmación (no se puede deshacer).
- **Datos:** una tabla nueva, `decisions`, privada como el resto (solo la lee el servidor). Si se borra la categoría, la decisión se queda sin ella. Entra en la exportación y se borra con la cuenta (RF-05).
- **API:** acción `decisions` en la función de categorías (`/api/categories/decisions`), junto al diario de experiencias: no quedan funciones libres.
- **Sin IA y sin detección de nada** (RES-09): el aviso de privacidad es el del diario de experiencias.
- **Lo que se repite** (patrones, por reglas fijas y sin IA): desde 8 decisiones revisadas, en «Tus decisiones», como mucho dos frases sobre las que salieron bien y dos sobre las que repetiría, contadas («De tus 7 decisiones que salieron bien, en 5 tuviste en cuenta «Amigos»»). Cuenta lo que tuvo en cuenta, cómo decidió y si había alternativas, solo si aparece en al menos la mitad del grupo y dos veces, y en grupos de al menos tres. Siempre como algo que aparece, con la nota «no un consejo». Antes de 8, cuántas lleva.
- **Fuera de alcance:** preguntas para reflexionar con IA (parte B, gasta saldo y necesita aprobarse como RF-37 y RF-40); editar la decisión; compartirla.

### Parte C: «Ayúdame a decidir»

Para una decisión que todavía no está tomada. Un recorrido corto, paso a paso y pensado primero para el móvil; se puede saltar cualquier paso salvo el primero:

1. **¿Qué tienes que decidir?**
2. **Las opciones**, de dos a cuatro. Sugiere «Esperar» y «No hacer nada», que también son opciones.
3. **Pros y contras** de cada opción, cada uno con su peso (poco, bastante, mucho). Una balanza se inclina hacia lo que pesa más: cuenta el peso, no cuántos hay. La ilustración más trabajada queda para más adelante, con la animación de la portada.
4. **10 minutos, 10 meses, 10 años:** cómo cree que se sentirá con la opción a la que se inclina.
5. **Imagina que salió mal:** qué pasó y qué puede hacer hoy para que no pase.
6. **Lo que te funcionó antes:** solo con al menos tres decisiones del diario que repetiría. Lo que tuvo en cuenta y cómo decidió en ellas, si aparece al menos dos veces («Amigos (2 de 3)»). Cuenta las que repetiría, no las que salieron bien (el resultismo), y lo dice como algo que aparece, no como un consejo.
7. **¿Con qué te quedas?** Una opción o «Todavía no lo sé». Con una opción, «Apuntarla en el diario» abre el formulario con el título ya escrito.

- **Nada se guarda ni se envía:** lo escrito vive en la pantalla y desaparece al cerrarla. Solo se guarda la decisión, si se apunta. Sin tabla, API ni datos nuevos.
- **Sin IA:** plantillas fijas en los dos idiomas.
- **Cuidado (RES-09):** al pie, siempre la misma línea, «Si una decisión te agobia mucho, hablarlo con alguien de confianza ayuda», con el enlace a las líneas de ayuda. No se detecta nada.
- **Dónde:** en Resultados, junto a «Apuntar una decisión». En Inicio, una tarjeta «¿Tienes que decidir algo?» al lado de «Hace tiempo que no miras» o, si esa no se ve, en la columna de «Tu equilibrio». Lleva a `/perfil/resultados#decidir`, que abre el recorrido. No lee datos, así que no mueve la página al cargar.

## Criterios de aceptación

1. Given Resultados
   When apunta una decisión con su título y «Mañana» como revisión
   Then la ve en «Esperan revisión», con la fecha en que se revisará, y sigue ahí al recargar

2. Given una decisión cuyo día de revisión ha llegado
   When abre los avisos de la cabecera
   Then ve «¿Cómo salió «título»?», que lleva a Resultados

3. Given una decisión pendiente
   When responde «Salió mal» y «Sí, lo repetiría»
   Then pasa a las revisadas, con una frase que lo describe sin juzgar, y deja de avisar

4. Given una decisión pendiente
   When responde «Aún no se sabe»
   Then sigue pendiente, con la revisión dentro de un mes

5. Given una decisión con fecha de revisión
   When abre el calendario
   Then ve ese día marcado con la decisión

6. Given decisiones guardadas
   When exporta o borra su cuenta (RF-05)
   Then salen en la exportación / se borran

7. Given «Ayúdame a decidir»
   When escribe la decisión y sus opciones, y un contra que pesa mucho frente a un pro pequeño
   Then la balanza se inclina hacia los contras, y no se ha enviado nada al servidor

8. Given al menos tres decisiones revisadas que repetiría, con algo en común
   When llega a «Lo que te funcionó antes»
   Then ve lo que aparece a menudo, con cuántas veces; con menos, el paso no aparece

9. Given el último paso
   When elige una opción y pulsa «Apuntarla en el diario»
   Then se abre el formulario con la decisión y la opción ya escritas en el título

10. Given 8 decisiones revisadas, 3 que salieron bien y en las 3 tuvo en cuenta a sus amigos
    When abre «Tus decisiones»
    Then lee «De tus 3 decisiones que salieron bien, en 3 tuviste en cuenta «Amigos»», como algo que aparece y no como un consejo; con menos de 8, cuántas lleva
