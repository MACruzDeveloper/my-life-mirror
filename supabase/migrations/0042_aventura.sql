-- RF-49: Aventura, la página completa. "Quiero probarlo": las experiencias del
-- catálogo que la persona ha guardado para más adelante. Solo la clave de la
-- actividad (nada de texto libre) y cuándo la marcó.
-- Privado: solo lo lee el servidor con la service role key (RLS sin políticas),
-- no se envía a la IA ni se comparte. Se borra con la cuenta.
--
-- Trae también los vídeos y podcasts de Aventura.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

create table if not exists public.adventure_wishes (
  user_id uuid not null references auth.users(id) on delete cascade,
  -- Una clave de src/modules/adventure/domain/catalog/activities.json (la valida el caso de uso).
  activity_key text not null check (char_length(activity_key) between 1 and 40),
  created_at timestamptz not null default now(),
  primary key (user_id, activity_key)
);

alter table public.adventure_wishes enable row level security;

-- La página enseña primero el más reciente: con segundos distintos para conservar el orden.
-- Aventura ya tenía tres vídeos en inglés (0033). Gente de distintas edades y
-- países, y el miedo como parte normal de empezar.
insert into public.inspiration_videos (category_key, kind, locale, youtube_id, title, minutes, created_at)
values
  ('aventura', 'video', 'es', 'eIJDYI2Ddys', 'Sal de tu zona de confort, entra en tu zona de aprendizaje. Karla Wheelock, alpinista', 5, '2026-12-17 10:00:02+00'),
  ('aventura', 'video', 'es', 'Z_c3m9rJ-Rc', 'La montaña es una escuela de vida. Carlos Soria, alpinista', 6, '2026-12-17 10:00:01+00'),
  ('aventura', 'video', 'es', 'feCU5yzeGuw', 'Aprender a vivir en el presente. Álvaro Neil, Biciclown', 5, '2026-12-17 10:00:00+00'),
  ('aventura', 'podcast', 'es', 'RQ1GbzzsyEs', 'Haz de tu vida la mejor de las aventuras. Odin Dupeyron', 47, '2026-12-17 10:00:02+00'),
  ('aventura', 'podcast', 'es', 'ckXP8mwO1ko', 'Con miedo también se suben las montañas. Viridiana Álvarez', 56, '2026-12-17 10:00:01+00'),
  ('aventura', 'podcast', 'es', '7okGRU0NALE', 'Lo que vino después de los 14 ochomiles. Edurne Pasaban en En Modo Avión', 76, '2026-12-17 10:00:00+00'),
  ('aventura', 'podcast', 'en', 'D1USWqSq35U', 'Overcoming fear. Alex Honnold on StarTalk', 58, '2026-12-17 10:00:02+00'),
  ('aventura', 'podcast', 'en', 'PWnpohR_n5I', 'Travelling solo: fears and tips. Meike Hijman on Supertalks', 66, '2026-12-17 10:00:01+00'),
  ('aventura', 'podcast', 'en', 'awLRiNhrNis', 'How to make your life exciting again. Mel Robbins', 38, '2026-12-17 10:00:00+00')
on conflict (category_key, locale, youtube_id) do nothing;
