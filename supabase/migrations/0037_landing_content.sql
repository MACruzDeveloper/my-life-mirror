-- ADM-05: lo que administración cambia en la página de una categoría: el vídeo o la
-- imagen a todo lo ancho, su frase por idioma y la canción. Sin fila (o con un campo
-- vacío), la página usa lo que trae la app. Los archivos van en Supabase Storage, en
-- el depósito `landing`, que crea el servidor la primera vez que se sube uno.
-- Solo lo lee y escribe el servidor (RLS sin políticas).
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

create table if not exists public.landing_content (
  category_key text primary key check (char_length(category_key) between 1 and 60),
  media_path text check (char_length(media_path) <= 120),
  song_path text check (char_length(song_path) <= 120),
  phrases jsonb not null default '{}'::jsonb
);

alter table public.landing_content enable row level security;
