-- RF-49: Deporte, la página completa. "Tu punto de partida": si la persona hace
-- deporte, cuántos días podría, si lo prefiere en grupo o por su cuenta y qué
-- intensidad busca. Son preferencias, no datos de salud: nunca se pregunta por
-- una dolencia ni por una discapacidad. Solo ordena el catálogo de deportes.
-- Privado: solo lo lee el servidor con la service role key (RLS sin políticas),
-- no se envía a la IA ni se comparte. Se borra con la cuenta.
--
-- Trae también los vídeos y podcasts de Deporte.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

create table if not exists public.sport_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  current_activity text not null check (current_activity in ('none', 'sometimes', 'routine')),
  days_per_week smallint not null check (days_per_week between 1 and 3),
  company text not null check (company in ('group', 'solo', 'any')),
  intensity text not null check (intensity in ('gentle', 'moderate', 'intense')),
  updated_at timestamptz not null default now()
);

alter table public.sport_profiles enable row level security;

-- La página enseña primero el más reciente: con segundos distintos para conservar el orden.
-- Además de los expertos, testimonios reales de gente que empezó tarde o sin ganas.
insert into public.inspiration_videos (category_key, kind, locale, youtube_id, title, minutes, created_at)
values
  ('deporte', 'video', 'es', 'Z4w7YNO-bFE', 'El mejor lugar para hacer ejercicio no es el gimnasio. José Luis Trejo', null, '2026-12-16 10:00:02+00'),
  ('deporte', 'video', 'es', 'EjTr3yx5_mM', 'Cómo entrenar la inteligencia de tu cuerpo. Estanislao Bachrach', null, '2026-12-16 10:00:01+00'),
  ('deporte', 'video', 'es', 'PXvz8zyuob0', 'Los beneficios del ejercicio para tu cerebro. Wendy Suzuki', null, '2026-12-16 10:00:00+00'),
  ('deporte', 'video', 'en', 'BDpVRVXYLR4', 'Starting mountain biking in her 50s. CBS Mornings', null, '2026-12-16 10:00:02+00'),
  ('deporte', 'video', 'en', 'F3yAYe26G1Y', 'How I accidentally learned to love exercise. Caroline Winkler', null, '2026-12-16 10:00:01+00'),
  ('deporte', 'podcast', 'es', 'ktZ3oDLNnxE', 'Cómo crear el hábito del ejercicio sin odiar el proceso. Patti Macías', 43, '2026-12-16 10:00:02+00'),
  ('deporte', 'podcast', 'es', 'koNbze1DarU', 'Lo que Japón me enseñó sobre vivir más y envejecer mejor. Ana Galeote', 65, '2026-12-16 10:00:01+00'),
  ('deporte', 'podcast', 'es', 'GyuJfKPx_X8', 'Entrena tu mente. Claudia Rivas', 60, '2026-12-16 10:00:00+00'),
  ('deporte', 'podcast', 'en', '9fT5g2zPaxg', 'The biggest myth about exercise. Shannon Ritchey with Jay Shetty', 47, '2026-12-16 10:00:02+00'),
  ('deporte', 'podcast', 'en', 'H_WJ5hgWLFo', 'How to get motivated when you don''t feel like it. Dr. K with Mel Robbins', 73, '2026-12-16 10:00:01+00'),
  ('deporte', 'podcast', 'en', 'BPZBIzf39M0', 'Change your body at any age. Rhonda Patrick with Mel Robbins', 86, '2026-12-16 10:00:00+00')
on conflict (category_key, locale, youtube_id) do nothing;
