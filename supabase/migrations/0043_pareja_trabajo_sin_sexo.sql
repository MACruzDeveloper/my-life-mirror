-- 18 dic. 2026, decisión del autor: reorganización de categorías.
--   a) Pareja pasa a ser sensible (RGPD art. 9: incluye la intimidad, que tendrá
--      su bloque dentro de la página) y su descripción incluye a quien no tiene
--      pareja. Quien la tenía activa sin consentimiento la ve desactivada: sus
--      puntuaciones se conservan (RF-12) y, al activarla otra vez, se le pide.
--   b) Sexo se retira y se borra todo lo de cada usuario en ella (notas,
--      recomendaciones, experiencias, reacciones: van en cascada con su copia
--      de la categoría). Los consentimientos se conservan como historial, como
--      en la 0018: no dicen nada de la vida sexual de nadie.
--   c) Trabajo, categoría nueva, no sensible.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que la usa. Repetible.

-- a) Pareja, sensible
update public.category_catalog
set is_sensitive_data = true,
    description = 'Tu relación de pareja, si la tienes, o cómo vives el amor y la intimidad sin ella.'
where key = 'pareja';

update public.category_translations t
set description = v.description
from public.category_catalog c, (values
  ('es', 'Tu relación de pareja, si la tienes, o cómo vives el amor y la intimidad sin ella.'),
  ('en', 'Your relationship if you have one, or how you experience love and intimacy without one.')
) as v(locale, description)
where c.key = 'pareja' and t.catalog_id = c.id and t.locale = v.locale;

update public.categories u
set is_sensitive_data = true,
    description = 'Tu relación de pareja, si la tienes, o cómo vives el amor y la intimidad sin ella.',
    status = case
      when exists (select 1 from public.consentimientos k where k.usuario_id = u.user_id and k.categoria_id = u.id::text) then u.status
      else 'inactive'
    end
where u.catalog_id = (select id from public.category_catalog where key = 'pareja');

-- b) Sexo, retirada y borrada
update public.category_catalog set retired_at = now() where key = 'sexo' and retired_at is null;
delete from public.categories where catalog_id = (select id from public.category_catalog where key = 'sexo');
delete from public.favorites where category_key = 'sexo';
delete from public.inspiration_videos where category_key = 'sexo';
delete from public.landing_content where category_key = 'sexo';

-- c) Trabajo
insert into public.category_catalog (name, description, is_sensitive_data, key)
select 'Trabajo', 'Tu trabajo u ocupación principal: cómo te sientes en lo que haces cada día.', false, 'trabajo'
where not exists (select 1 from public.category_catalog where key = 'trabajo');

insert into public.category_translations (catalog_id, locale, name, description)
select id, v.locale, v.name, v.description
from public.category_catalog
cross join (values
  ('es', 'Trabajo', 'Tu trabajo u ocupación principal: cómo te sientes en lo que haces cada día.'),
  ('en', 'Work', 'Your job or main occupation: how you feel about what you do each day.')
) as v(locale, name, description)
where key = 'trabajo'
on conflict (catalog_id, locale) do nothing;
