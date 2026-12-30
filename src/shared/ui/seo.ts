/**
 * La dirección pública de la app: la de las URL canónicas, el sitemap y las vistas
 * previas al compartir (SEO). Si cambia (un dominio propio), cambia aquí, en
 * `index.html`, `public/robots.txt` y `public/sitemap.xml` (un test lo comprueba).
 */
export const SITE_URL = "https://my-life-mirror.vercel.app";

/**
 * GEO: quién hace la app (en «Sobre el proyecto» y en los datos estructurados de `index.html`,
 * que repite estos valores: un test lo comprueba). Un alias y su perfil público, por decisión del
 * autor; sin empresa detrás, es una `Person` y no una `Organization`.
 */
export const AUTHOR = { name: "MACruzDeveloper", url: "https://github.com/MACruzDeveloper" } as const;

/** Dónde escribir por los datos personales (Contacto de la política de privacidad). */
export const CONTACT_EMAIL = "txikicruz@gmail.com";

/** Última revisión del contenido general (fecha ISO): se ve en «Sobre el proyecto» y va en sus datos estructurados. Actualizarla al revisarlo. */
export const CONTENT_REVIEWED = "2026-12-25";
