-- RF-49: Voluntariado, la página completa (fase 1). "Cómo quieres ayudar": las
-- causas que le mueven y si prefiere ayudar con tiempo, con dinero o con las dos
-- cosas. Solo para ordenar las ideas de la página. Nunca el nombre de una ONG.
-- Privado: solo lo lee el servidor con la service role key (RLS sin políticas),
-- no se envía a la IA ni se comparte. Se borra con la cuenta.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

create table if not exists public.volunteer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  causes text[] not null default '{}' check (causes <@ array['elderly', 'children', 'animals', 'nature', 'homeless', 'health', 'refugees', 'education']::text[]),
  way text check (way is null or way in ('time', 'money', 'both')),
  updated_at timestamptz not null default now()
);

alter table public.volunteer_profiles enable row level security;
