-- RF-49 (Vida social): personas, sitios y planes favoritos. Pueden ser datos de
-- otras personas: se guarda lo mínimo (un nombre o apodo, cada cuánto apetece
-- verse y el último día), no se envían a la IA ni se comparten. Privados: solo
-- los lee el servidor con la service role key (RLS sin políticas). Se borran con
-- la cuenta.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('person', 'place', 'plan')),
  name text not null check (char_length(name) between 1 and 60),
  every_days smallint check (every_days in (7, 14, 30, 90, 180)),
  last_met_on date,
  created_at timestamptz not null default now(),
  check (kind = 'person' or (every_days is null and last_met_on is null))
);

create index if not exists favorites_user_idx on public.favorites (user_id);

alter table public.favorites enable row level security;
