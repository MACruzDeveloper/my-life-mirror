# Historia: Caducidad de los datos (SEC-07)

**Estado:** implementada el 31 dic. (sin publicar; decisiones cerradas más abajo).
**Nivel:** 2 — Spec Anchored ([10_Enfoque_SDD.md](../requirements-analysis/10_Enfoque_SDD.md))
**Referencias:** [SEC-06](SEC-06-cifrado-de-datos-intimos.md) (cifrado), RF-05 (exportar y borrar), RGPD art. 5.1.e (limitación del plazo de conservación), [plan de seguridad](../security/01_Plan_Seguridad.md), petición del autor del 30 dic. ("cuanto menos guardemos, menos riesgo").

Como persona que escribe en la app cosas íntimas de su vida
Quiero que lo antiguo que ya no uso se borre solo
Para que, si algún día hay una filtración, haya lo mínimo que filtrar

## Contexto

SEC-06 cifra lo íntimo, pero cifrar no es borrar: lo que se guarda sigue ahí años después, aunque nadie lo vuelva a mirar. Lo que más expone a una persona es su texto libre antiguo (notas, experiencias, decisiones) y las cuentas que nadie usa.

No se borra a los pocos días todo lo que es íntimo: eso rompería lo que da valor a la app, porque se usa de forma continua. Se pierden, por ejemplo, los días sin fumar, el "hace un mes que no ves a…", las fechas de cada año, la evolución de las puntuaciones o la página de Pareja adaptada a tu situación.

## Alcance

### 1. Caducidad que elige la persona

- **En "Privacidad y datos"**, una opción: "Borrar mis notas, experiencias y decisiones pasados 3, 6 o 12 meses, o nunca".
- **Qué caduca, por su fecha** (la de creación; las fechas no van cifradas, así que se puede buscar por ellas):
  - **La nota de cada puntuación:** se borra la nota y se queda la puntuación, así la evolución sigue completa.
  - **Las experiencias del diario:** se borran enteras. Si estaba compartida, deja de verse.
  - **Las decisiones (RF-51):** se borran enteras, contando desde que se revisaron; si no se han revisado, desde que se crearon.
- **Qué no caduca**, porque se usa de forma continua: el perfil, los contactos, sitios y planes, las fechas importantes, los contadores y hábitos de Salud, la situación de Pareja, las finanzas, los retos y los hitos. Se borran con la cuenta, como ahora.
- **Aviso antes de borrar:** una semana antes, un aviso en la campana (UX-11). Por ejemplo: "El 12 de enero se borrarán 4 notas y 2 experiencias de antes del 12 de enero de 2026". Enlaza a "Privacidad y datos", desde donde se puede exportar (RF-05) o cambiar el plazo.
- **Cambiar el plazo a uno más corto** no borra nada en el momento: lo que quede fuera pasa a borrarse en el siguiente borrado, con su aviso de una semana.

### 2. Cuentas inactivas

- **La regla:** una cuenta sin ninguna actividad en 12 meses se puede borrar entera. No se borra sola: la borra el administrador.
- **Aviso al administrador, no a la persona:** en la campana de quien tiene el rol `admin`, un aviso: "3 cuentas llevan más de 12 meses sin actividad". Enlaza a la pestaña de usuarios de `/admin`, donde esas cuentas salen marcadas como "Inactiva" y se borran con la acción "Eliminar" que ya existe (pide la contraseña y queda en el registro de auditoría, [ADM-03](ADM-03-gestion-usuarios.md)). El aviso solo da el número: el detalle (email y último acceso, lo mismo que ya ve hoy) está en el panel.
- **Qué cuenta como actividad:** entrar o usar la app con la sesión abierta. `last_sign_in_at` de Supabase no basta, porque con la sesión renovada (SEC-05) alguien puede usar la app meses sin volver a iniciar sesión. Una columna `last_active_at` en `profiles` se actualiza como mucho una vez al día, al comprobar la sesión, y el "Último acceso" del panel pasa a leerla.
- **Se dice claramente** en la política de privacidad, en la tarjeta "Tu privacidad en 5 segundos" y en "Privacidad y datos": "Si no usas la app en 12 meses, podemos borrar tu cuenta y todos tus datos".

### 3. Cómo se ejecuta

- **Un borrado diario en la propia base**, con `pg_cron` de Supabase y una función SQL (`public.expire_data(now)`), solo para la caducidad del apartado 1. No usa ninguna función de Vercel (ya hay 12, el máximo) ni necesita la clave de cifrado, porque busca solo por fechas.
- **El plazo de cada persona,** en una columna nueva de `profiles` (`retention_months`, sin cifrar: solo dice cuánto tiempo guarda). Se valida en el servidor con una lista `as const` (`[3, 6, 12]`, o vacío para "nunca").
- **Los avisos de la campana** (el de lo que va a caducar y el de las cuentas inactivas, este solo para `admin`) los calcula el servidor de avisos que ya existe (`agenda`), sin funciones nuevas.

## Decisiones (30 dic.)

1. **Plazo por defecto: 12 meses** para todas las cuentas, no "nunca": lo mínimo es lo normal. Las cuentas que ya existen lo reciben con un aviso en la campana, y su primer borrado se hace 30 días después de publicar, para dar tiempo a exportar o elegir "nunca".
2. **Cuentas inactivas: sin correo.** La app no envía correos propios (Supabase solo envía los de la cuenta). En vez de avisar a la persona y borrar solo, se avisa al administrador, que decide y borra desde el panel. Un servicio de correo (Resend) para avisar a la persona antes queda para más adelante, con la apertura a personas reales.
3. **Inactividad: 12 meses.**

## Fuera de alcance

- **Guardar lo íntimo solo en el dispositivo** (Pareja, Salud y Espiritualidad, en el navegador y nunca en el servidor). Es la protección más fuerte, pero tiene un precio: no se sincroniza entre dispositivos y se pierde si se borran los datos del navegador. Si se quiere, irá en su propia historia.
- **Caducidad de las copias de seguridad propias** (`npm run backup:db`): son del autor, en su ordenador. La política ya dice que van cifradas (SEC-06).

## Criterios de aceptación

- **Given** una persona con el plazo en 6 meses y una nota de hace 7 meses, **When** se ejecuta el borrado diario, **Then** la nota desaparece, la puntuación de ese día sigue y su evolución no cambia.
- **Given** esa misma persona, una experiencia compartida de hace 7 meses y una de hace 2, **When** se ejecuta el borrado, **Then** la antigua desaparece del diario y de lo compartido, y la reciente sigue.
- **Given** algo que caducará dentro de 7 días, **When** la persona abre la campana, **Then** ve cuántas notas, experiencias y decisiones se borrarán y en qué fecha, con un enlace a "Privacidad y datos".
- **Given** una persona con el plazo en "nunca", **When** se ejecuta el borrado, **Then** no se le borra nada suyo por antigüedad.
- **Given** una cuenta sin actividad en 12 meses, **When** el administrador abre la campana, **Then** ve cuántas cuentas están inactivas, con un enlace al panel donde salen marcadas como "Inactiva". **And** una persona sin el rol `admin` nunca ve ese aviso.
- **Given** una cuenta que usó la app ayer con la sesión renovada, sin volver a iniciar sesión, **When** se calculan las inactivas, **Then** no sale entre ellas.
- **Given** una cuenta inactiva, **When** el administrador la elimina desde el panel, **Then** se borran la cuenta y todos sus datos, igual que con "Eliminar mi cuenta", y queda en el registro de auditoría.

## Pruebas

- **Unitarias (nivel CORE):** qué fecha límite sale de cada plazo; qué caduca y qué no; el texto del aviso con sus cifras.
- **E2E con `api/`** (Supabase local), llamando a la función SQL con una fecha adelantada en vez de esperar al `pg_cron`: la caducidad, leyendo las tablas directamente; y el aviso de cuentas inactivas, con una cuenta de prueba con `last_active_at` antiguo.

## Al terminar

- La política de privacidad (con su versión nueva, porque cambia el tratamiento), la tarjeta "Tu privacidad en 5 segundos" y el plan de seguridad dicen lo que hay.
- ADR-04 anota el `pg_cron` y por qué no es una función de Vercel.
- En producción: activar la extensión `pg_cron` en Supabase, ejecutar la migración y comprobar el primer borrado.

## Cómo quedó

- **Base de datos** (`0068_caducidad_datos.sql`): en `profiles`, `retention_months` (12 por defecto), `retention_grace_until` (las cuentas que ya existían, 30 días tras ejecutar la migración) y `last_active_at`. Tres funciones: `retention_cutoffs` (la fecha límite de cada cuenta), `expire_data` (el borrado, con `pg_cron` a las 03:30 UTC) y `expiring_data` (lo que se borrará, para el aviso). Ninguna se puede llamar con la clave pública.
- **Servidor:** `DataRetention` (dominio y casos de uso de `accounts`), con su repositorio aparte del perfil, para que guardar el perfil nunca toque el plazo. `/api/accounts/retention` (GET y POST) va en la función de cuentas. La comprobación de sesión apunta la actividad. Los avisos (`retentionNotices`) los calcula la campana.
- **Interfaz:** "Borrar lo antiguo" en "Privacidad y datos"; tres avisos nuevos en la campana (lo que caduca, el plazo nuevo de las cuentas que ya existían y, solo para `admin`, las cuentas inactivas), y "Inactiva" en el panel. El "Último acceso" del panel lee la última actividad. De paso se corrigió que "Alta" y "Último acceso" salieran siempre vacías: la interfaz leía `createdAt` y `lastSignInAt`, y la API envía `creadoEn` y `ultimoAcceso`.
- **Texto:** la política (versión 2026-12) gana "Cuánto tiempo se guardan", y la tarjeta de privacidad lo menciona en "Tú decides".
- **Pruebas:** unitarias en nivel CORE y `e2e/api/data-expiry.spec.ts`, en serie porque el borrado es para todas las cuentas.

