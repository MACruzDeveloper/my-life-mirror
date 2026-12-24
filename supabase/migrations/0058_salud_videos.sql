-- RF-49: Salud, fase 2. Sus vídeos y podcasts, elegidos por el autor (20 dic. 2026).
-- Dormir mejor, cambiar hábitos, comer y moverse, y salud mental; de médicos,
-- divulgadores y charlas TED. Ninguno marcado como promoción pagada en YouTube.
-- La página enseña primero el más reciente: con segundos distintos para conservar el orden.
--
-- Repetible.

insert into public.inspiration_videos (category_key, kind, locale, youtube_id, title, minutes, created_at)
values
  ('salud', 'video', 'es', 'Unnvetjp0lk', 'Cómo resolver el insomnio y mejorar tu calidad de sueño. Dr. La Rosa', 16, '2026-12-20 10:00:02+00'),
  ('salud', 'video', 'es', 'bSkuXi56I3k', 'Los 5 hábitos que transforman tu vida. David Samra, TEDx', 18, '2026-12-20 10:00:01+00'),
  ('salud', 'video', 'es', 'uuUkYXMKABQ', 'Cómo nuestra alimentación afecta al cerebro. Mia Nacamulli, TED-Ed', 5, '2026-12-20 10:00:00+00'),
  ('salud', 'podcast', 'es', 'RZDJSbBdF6Q', '7 hábitos para dormir mejor y tener más energía. Nuria Roure, Tiene Sentido', 106, '2026-12-20 10:00:02+00'),
  ('salud', 'podcast', 'es', 'p4RN0RJqbQ0', 'El secreto para dormir bien de verdad. Eduard Estivill, Roca Project', 110, '2026-12-20 10:00:01+00'),
  ('salud', 'podcast', 'es', 'sGk3mrt6cM8', '5 hábitos para cuidar tu salud mental. Dr. Mora, psiquiatra, Impacientes', 45, '2026-12-20 10:00:00+00'),
  ('salud', 'video', 'en', '5MuIMqhT8DM', 'Sleep is your superpower. Matt Walker, TED', 19, '2026-12-20 10:00:02+00'),
  ('salud', 'video', 'en', '-moW9jvvMr4', 'A simple way to break a bad habit. Judson Brewer, TED', 9, '2026-12-20 10:00:01+00'),
  ('salud', 'video', 'en', 'BHY0FxzoKZE', 'The brain-changing benefits of exercise. Wendy Suzuki, TED', 13, '2026-12-20 10:00:00+00'),
  ('salud', 'podcast', 'en', '-Kd7I6GrdGM', '8 healthy, realistic habits that make a big difference. Mel Robbins', 46, '2026-12-20 10:00:02+00'),
  ('salud', 'podcast', 'en', '0ukeDz3XHEk', '6 health habits I learnt from experts in 2026. The Doctor''s Kitchen', 36, '2026-12-20 10:00:01+00'),
  ('salud', 'podcast', 'en', '-OBCwiPPfEU', 'The biology of sleep and your unique sleep needs. Dr. Matt Walker, Huberman Lab', 180, '2026-12-20 10:00:00+00')
on conflict (category_key, locale, youtube_id) do nothing;
