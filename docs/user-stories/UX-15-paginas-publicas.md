# Historia: Ver qué ofrece la app antes de crear una cuenta (UX-15)

**Nivel:** 2 — Spec Anchored ([10_Enfoque_SDD.md](../requirements-analysis/10_Enfoque_SDD.md))
**Referencias:** [RF-49](RF-49-paginas-completas.md) (páginas de categoría), [UX-08](UX-08-portada-con-imagen.md) (portada), [UX-11](UX-11-cabecera-y-avisos.md) (cabecera), RNF-10 (i18n), RNF-06 (mobile-first), decisión del autor del 25 dic. 2026

Como persona que aún no tiene cuenta
Quiero ver las categorías y cómo funciona la app
Para decidir si me interesa antes de registrarme

## Qué puede hacer cada persona

| Página | Sin sesión | Con sesión |
|---|---|---|
| Portada `/` | Leer el lema, ir a categorías, a «Cómo funciona», iniciar sesión o crear cuenta | Lo mismo, con su menú de cuenta y «Cerrar sesión» |
| Categorías `/categorias` | Ver todas las categorías con su descripción y entrar en cada una | Igual que hoy: las suyas, activas o no |
| Una categoría `/categorias/:clave` | Leer qué puede hacer en ella, ver la imagen y la frase, oír su canción, ver los vídeos, los podcasts y las páginas relacionadas; un botón para crear cuenta | Igual que hoy: sus datos, ideas, planes y bloques propios |
| Cómo funciona `/como-funciona` | Los pasos de la app (entrevista, resultados, ideas) | Lo mismo |

## Decisiones

- **Las mismas direcciones.** `/categorias` y `/categorias/:clave` sirven a los dos; el contenido cambia según haya sesión. Un enlace compartido funciona para cualquiera.
- **Sin sesión, solo lo común:** cabecera de la categoría (imagen, título, descripción, canción), «Qué puedes hacer aquí» (una lista breve por categoría, en tono de posibilidades), el bloque de vídeo o imagen con su frase, los vídeos y podcasts, «Para explorar» y las páginas relacionadas. Nada que lea o guarde datos de una persona.
- **Una cabecera para toda la app.** Sin sesión: logo (sin enlace en la propia portada), Categorías, Cómo funciona, idioma, Iniciar sesión y Crear cuenta. Con sesión: la de hoy.
- **En el servidor**, los textos del catálogo, lo que administración cambia en una página y los vídeos pasan a ser públicos (son contenido común, no datos personales), con una plantilla de solo lectura sin sesión: solo `GET`, comprueba el origen y nunca toca datos de usuarios. Van en sus funciones de siempre (el límite de 12 está alcanzado).
- **«Cómo funciona»** deja la portada y pasa a su página; en la portada, al bajar, el lema se desplaza a la izquierda.

## Criterios de aceptación

1. Given una persona sin sesión
   When abre `/categorias/salud`
   Then ve la cabecera de Salud, «Qué puedes hacer aquí», los vídeos y un botón para crear cuenta, y no se le pide iniciar sesión

2. Given una persona sin sesión en una página de categoría
   When la página termina de cargar
   Then no se ha llamado a ningún endpoint con datos de una persona

3. Given una persona con sesión
   When abre `/categorias/salud`
   Then ve su página completa, como hasta ahora

4. Given la portada con sesión
   When se abre el menú de cuenta
   Then está «Cerrar sesión»

5. Given la interfaz en inglés
   When se abre una página pública
   Then todo el texto sale en inglés
