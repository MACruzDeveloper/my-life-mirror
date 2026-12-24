-- RF-49: Formación, la página completa. "Tus retos de aprendizaje": un idioma,
-- un curso, una carrera, una FP, una oposición, un certificado, un carné o un
-- libro para aprender, con su fecha límite si la hay y su estado. Privado: solo
-- lo lee el servidor con la service role key (RLS sin políticas), no se envía a
-- la IA ni se comparte. Se borra con la cuenta.
--
-- Trae también los vídeos y podcasts de Formación.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

create table if not exists public.learning_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('language', 'course', 'degree', 'vocational', 'publicExam', 'certificate', 'license', 'book')),
  title text not null check (char_length(title) between 1 and 80),
  status text not null check (status in ('pending', 'inProgress', 'achieved')),
  due_on date,
  achieved_on date,
  created_at timestamptz not null default now(),
  -- El día del logro, solo en lo conseguido (y siempre en lo conseguido).
  constraint learning_goals_achieved_check check ((status = 'achieved') = (achieved_on is not null))
);

create index if not exists learning_goals_user_idx on public.learning_goals (user_id, created_at);

alter table public.learning_goals enable row level security;

-- La página enseña primero el más reciente: con segundos distintos para conservar el orden.
insert into public.inspiration_videos (category_key, kind, locale, youtube_id, title, minutes, created_at)
values
  ('formacion', 'video', 'es', 'bFrSwbhe8Bo', '¿Es más difícil aprender de adultos? Mariano Sigman', null, '2026-12-16 10:00:02+00'),
  ('formacion', 'video', 'es', 'bNL2g44dSdk', 'Nunca es tarde para aprender. Carol Dweck', null, '2026-12-16 10:00:01+00'),
  ('formacion', 'video', 'es', 'rRftFZgHmIw', 'Aprender a aprender. Héctor Ruiz', null, '2026-12-16 10:00:00+00'),
  ('formacion', 'video', 'en', '4qxROUatTzk', 'The science of learning new things. Tania Lombrozo', null, '2026-12-16 10:00:02+00'),
  ('formacion', 'video', 'en', 'o_XVt5rdpFY', 'The secrets of learning a new language. Lýdia Machová', null, '2026-12-16 10:00:01+00'),
  ('formacion', 'video', 'en', 'T8jz74FTUNU', 'Returning to school mid-career. Candice Neveu', null, '2026-12-16 10:00:00+00'),
  ('formacion', 'podcast', 'es', '7_yjl0_54VA', 'Cómo se aprende después de los 40. Gerry Garbulsky', 85, '2026-12-16 10:00:02+00'),
  ('formacion', 'podcast', 'es', 'sKoDW_giiP4', 'Técnicas de estudio para no olvidar lo que aprendes. Úrsula Campos', 73, '2026-12-16 10:00:01+00'),
  ('formacion', 'podcast', 'es', 'CyW8IXeyV18', 'Cómo aprender un idioma de adulto. Luca Lampariello', 49, '2026-12-16 10:00:00+00'),
  ('formacion', 'podcast', 'en', 'ddq8JIMhz7c', 'Optimal protocols for studying and learning. Andrew Huberman', 101, '2026-12-16 10:00:02+00'),
  ('formacion', 'podcast', 'en', 'BtwaJu80Rk4', 'Talking learning science. Scott H. Young with Justin Sung', 71, '2026-12-16 10:00:01+00'),
  ('formacion', 'podcast', 'en', 'vd2dtkMINIw', 'Learning how to learn. Barbara Oakley', 68, '2026-12-16 10:00:00+00')
on conflict (category_key, locale, youtube_id) do nothing;
