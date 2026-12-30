# Historia: Cifrado de los datos íntimos (SEC-06)

**Nivel:** 2 — Spec Anchored ([10_Enfoque_SDD.md](../requirements-analysis/10_Enfoque_SDD.md))
**Referencias:** RES-04 y RD-06 (datos de categoría especial, art. 9 RGPD), [ADR-04](../architecture-decisions/04_Almacenamiento_Datos.md) (cifrado de campos sensibles, previsto y sin hacer), [plan de seguridad](../security/01_Plan_Seguridad.md), RF-05 (exportar y borrar), petición del autor del 30 dic.

Como persona que cuenta en la app cosas íntimas de su vida
Quiero que, si alguien consigue una copia de la base de datos, no pueda leerlas
Para que una filtración no me exponga a mí ni a las personas que nombro

## Contexto

Supabase cifra el disco y las conexiones, pero quien tenga acceso a la base (una cuenta robada, una copia de seguridad perdida, un fallo del proveedor) lo lee todo en claro. Con este cambio, lo íntimo se guarda cifrado con una clave que no está en la base, sino en el servidor de la app (Vercel): una copia de la base, sola, no sirve.

Lo que **no** cubre: quien entre en la cuenta de Vercel o en el código del servidor tiene la clave. Esas cuentas tienen segundo factor (30 dic.).

## Alcance

- **Qué se cifra:**
  - **Todo lo que la persona escribe con sus palabras:** notas de cada puntuación, experiencias, decisiones (título, en qué se fijó y cómo se sintió), eventos, fechas importantes, personas, sitios, planes y prácticas, hitos, retos de aprendizaje, el trabajo soñado, «¿Dónde te ves?» de Trabajo con sus notas (migración 0067: se quedó fuera al principio) y los nombres de las finanzas.
  - **Cómo está:** la puntuación de cada categoría, en todas (es lo que dice cómo está la persona, y cifrarlas todas es más simple que distinguir).
  - **Lo de las categorías sensibles** (Pareja, Salud, Espiritualidad): la situación de pareja y el año, los hábitos de salud, el ritual de sueño y los contadores de hábitos (también qué hábito es: «dejar de fumar» ya dice mucho).
  - **Las cantidades de las finanzas.**
  - **El perfil:** nombre, fecha de nacimiento y género (decisión del autor, 30 dic.).
- **Qué no se cifra, y por qué:**
  - Lo que hace falta para buscar y ordenar: ids, el usuario, la categoría, las fechas y los tipos cerrados que no dicen nada íntimo (el tipo de una fecha, el de un reto).
  - El consentimiento de cada categoría: es la prueba legal, y tiene que poder leerse.
  - El email: lo guarda Supabase Auth para iniciar sesión.
  - Las ideas reescritas por la IA: salen del catálogo y de categorías no sensibles.
- **Cómo:**
  - AES-256-GCM, de `node:crypto` (sin dependencias nuevas), con un vector aleatorio por valor: el mismo texto cifrado dos veces da dos resultados distintos, y cualquier cambio en el dato cifrado se detecta.
  - Formato `v1.<vector>.<cifrado>`: la versión permite cambiar de clave más adelante sin perder lo anterior.
  - La clave (32 bytes), en la variable `DATA_ENCRYPTION_KEY` de Vercel, nunca en Supabase ni en Git. En local y en los tests, una de prueba.
  - Se cifra y descifra en los repositorios de Supabase (capa de infraestructura): el dominio, los casos de uso y la interfaz no cambian. La validación sigue en zod.
- **Base de datos:** una migración pasa esas columnas a texto y quita sus comprobaciones (longitudes, listas de valores), que ya hace el servidor antes de guardar. Las listas (hábitos, influencias, recaídas) se guardan como un solo texto cifrado. Los contadores de hábitos dejan de identificarse por el hábito y pasan a tener su propio id.
- **Datos que ya existen:** un script, `npm run encrypt:existing`, los cifra; se puede repetir sin cifrar dos veces lo mismo. Mientras no se ejecute en producción, la lectura acepta los valores antiguos sin cifrar; después, se quita esa excepción en otro cambio.
- **Exportar y borrar (RF-05):** la exportación sale descifrada, como ahora; borrar no cambia.
- **Copias de seguridad:** `npm run backup:db` guardará los datos cifrados, inservibles sin la clave.
- **La clave, a salvo:** si se pierde, se pierden todos los datos cifrados. El autor la guarda también fuera de Vercel (en su gestor de contraseñas).

## Criterios de aceptación

- **Given** una persona que guarda una nota, una decisión o su situación de pareja, **When** se lee esa fila directamente en la base, **Then** el valor no contiene el texto original y empieza por `v1.`.
- **Given** esa misma persona, **When** vuelve a la app o exporta sus datos, **Then** ve y descarga sus datos tal cual los escribió.
- **Given** un valor cifrado modificado en la base, o una clave distinta, **When** el servidor lo lee, **Then** falla con un error en vez de devolver datos alterados.
- **Given** una base con datos antiguos sin cifrar, **When** se ejecuta el script dos veces, **Then** todo queda cifrado una sola vez y la app lo sigue leyendo.

## Pruebas

- **Unitarias (nivel CORE, 100 %):** cifrar y descifrar; dos cifrados del mismo texto son distintos; un dato alterado o una clave distinta fallan; un valor antiguo sin cifrar se lee tal cual.
- **E2E con `api/`** (Supabase local): guardar una nota y comprobar, leyendo la tabla directamente, que está cifrada; y que la app la muestra bien.

## Al terminar

- ADR-04 y el plan de seguridad dicen lo que hay (hoy se contradicen: uno lo da por previsto y el otro por descartado).
- El README explica cómo crear la clave para el entorno local y para Vercel.
- La tarjeta de privacidad de la portada podrá decir «lo más íntimo, cifrado con una clave aparte».
