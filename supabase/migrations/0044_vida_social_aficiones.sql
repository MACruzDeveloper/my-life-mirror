-- RF-49: Vida social incluye el ocio (decisión del autor, 18 dic. 2026).
--   a) "Tus aficiones": las del catálogo que la persona marca como "Me gusta"
--      o "Quiero probar". Solo la clave de la afición y la marca (nada de texto
--      libre). Privado: solo lo lee el servidor con la service role key (RLS
--      sin políticas), no se envía a la IA ni se comparte. Se borra con la cuenta.
--   b) La descripción de Vida social nombra las aficiones. En las copias de
--      cada usuario, solo si conservan la descripción de siempre.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

-- a) Tus aficiones
create table if not exists public.hobby_marks (
  user_id uuid not null references auth.users(id) on delete cascade,
  -- Una clave de src/modules/hobbies/domain/catalog/hobbies.json (la valida el caso de uso).
  hobby_key text not null check (char_length(hobby_key) between 1 and 40),
  mark text not null check (mark in ('likes', 'wantsToTry')),
  created_at timestamptz not null default now(),
  primary key (user_id, hobby_key)
);

alter table public.hobby_marks enable row level security;

-- b) La descripción
update public.category_catalog
set description = 'Amistades, tiempo con otras personas y tus aficiones.'
where key = 'vidaSocial';

update public.category_translations t
set description = v.description
from public.category_catalog c, (values
  ('es', 'Amistades, tiempo con otras personas y tus aficiones.'),
  ('en', 'Friendships, time with other people and your hobbies.')
) as v(locale, description)
where c.key = 'vidaSocial' and t.catalog_id = c.id and t.locale = v.locale;

update public.categories u
set description = 'Amistades, tiempo con otras personas y tus aficiones.'
where u.catalog_id = (select id from public.category_catalog where key = 'vidaSocial')
  and u.description = 'Amistades y tiempo con otras personas.';
