-- RF-49: Familia, la página completa (fase 1). "Tu familia": si hay hijos o
-- hijas (sí, no o prefiero no decirlo), sus edades por tramos (nunca fechas ni
-- nombres) y si en casa hay mascotas. Solo para ordenar los planes de la página.
-- Privado: solo lo lee el servidor con la service role key (RLS sin políticas),
-- no se envía a la IA ni se comparte. Se borra con la cuenta.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

create table if not exists public.family_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  children text check (children is null or children in ('yes', 'no', 'undisclosed')),
  -- Solo con hijos (el caso de uso las vacía si no).
  child_ages text[] not null default '{}' check (child_ages <@ array['baby', 'child', 'teen', 'adult']::text[]),
  pets text[] not null default '{}' check (pets <@ array['dog', 'cat', 'other']::text[]),
  updated_at timestamptz not null default now()
);

alter table public.family_profiles enable row level security;
