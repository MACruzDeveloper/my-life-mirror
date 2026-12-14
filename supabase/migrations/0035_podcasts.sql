-- RF-49 / ADM-04: los podcasts de las páginas de categoría. Comparten tabla con
-- los vídeos de inspiración (los dos son enlaces de YouTube curados por
-- administración); se distinguen por el tipo, y los podcasts llevan su duración.
--
-- Trae los vídeos y podcasts de Vida social, variados en
-- edad (adolescentes, adultos, mayores) y en ámbito (amistad, trabajo, comunidad).
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

alter table public.inspiration_videos
  add column if not exists kind text not null default 'video' check (kind in ('video', 'podcast')),
  add column if not exists minutes integer check (minutes between 1 and 600);

-- La página enseña primero el más reciente: con segundos distintos para conservar el orden.
insert into public.inspiration_videos (category_key, kind, locale, youtube_id, title, minutes, created_at)
values
  ('vidaSocial', 'video', 'es', 'gyPeUBQNrx0', 'Los tres tipos de amistad', null, '2026-12-13 10:00:02+00'),
  ('vidaSocial', 'video', 'es', 'gaCb91AnP0k', 'Trabajo en equipo: las claves de una montañera. Karla Wheelock, alpinista', null, '2026-12-13 10:00:01+00'),
  ('vidaSocial', 'video', 'es', 'n-zCr2cI6Io', 'Diseña la vejez que quieres vivir. Patricia Kelly, periodista', null, '2026-12-13 10:00:00+00'),
  ('vidaSocial', 'video', 'en', 'myjZrpMVLRE', 'The Simple Habit for a Happier Social Life. Nicholas Epley', null, '2026-12-13 10:00:02+00'),
  ('vidaSocial', 'video', 'en', 'DYpmewVFACM', '5 steps to remove yourself from drama at work. Anastasia Penright', null, '2026-12-13 10:00:01+00'),
  ('vidaSocial', 'video', 'en', 'LpSDuDIaBGk', 'Why Social Health Is Key to Happiness and Longevity. Kasley Killam', null, '2026-12-13 10:00:00+00'),
  ('vidaSocial', 'podcast', 'es', '41FmC4WP_fM', '¿Por qué no encajo en los grupos? Entiende Tu Mente', 24, '2026-12-13 10:00:02+00'),
  ('vidaSocial', 'podcast', 'es', 'b5U_9RNBEKQ', '80 años de Harvard lo confirman: la felicidad es amor. Margarita Tarragona, psicóloga', 27, '2026-12-13 10:00:01+00'),
  ('vidaSocial', 'podcast', 'es', '02RMCYk3aZo', 'La amabilidad es una estrategia de supervivencia. Jonathan Benito, neurocientífico', 70, '2026-12-13 10:00:00+00'),
  ('vidaSocial', 'podcast', 'en', 'CNBxIhxHHxM', 'Simon Sinek & Trevor Noah on Friendship, Loneliness, Vulnerability, and More', 24, '2026-12-13 10:00:02+00'),
  ('vidaSocial', 'podcast', 'en', '714IB4avhWg', 'Is Your Social Life Missing Something? Priya Parker on The Ezra Klein Show', 93, '2026-12-13 10:00:01+00'),
  ('vidaSocial', 'podcast', 'en', '_CxmzkYPvsg', 'What 85 years of research says is the real key to happiness. Robert Waldinger', 62, '2026-12-13 10:00:00+00')
on conflict (category_key, locale, youtube_id) do nothing;
