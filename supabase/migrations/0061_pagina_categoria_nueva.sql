-- ADM-06: la página de una categoría creada desde administración: su imagen de
-- cabecera (escritorio y móvil) y su icono, siempre los tres juntos. Sin ellos, la
-- categoría no tiene página ("Próximamente"). `category_key` es aquí el id de la
-- categoría en el catálogo: solo las estándar tienen clave estable.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

alter table public.landing_content
  add column if not exists hero_path text check (char_length(hero_path) <= 120),
  add column if not exists hero_mobile_path text check (char_length(hero_mobile_path) <= 120),
  add column if not exists icon text check (char_length(icon) <= 40);

alter table public.landing_content drop constraint if exists landing_content_page_complete;
alter table public.landing_content
  add constraint landing_content_page_complete check (num_nonnulls(hero_path, hero_mobile_path, icon) in (0, 3));
