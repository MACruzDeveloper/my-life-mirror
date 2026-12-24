-- RF-49: Trabajo, fase 1. La situación laboral (decide qué se ve en la página),
-- dónde se ve la persona en 5, 10 y 20 años (una dirección de la lista y una
-- nota corta por plazo) y su trabajo soñado (clave del catálogo dreamJobs.json).
-- No es un dato sensible y nunca guarda empresa ni sueldo. Privado: solo lo lee
-- el servidor con la service role key (RLS sin políticas), no se envía a la IA
-- ni se comparte. Se borra con la cuenta.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

create table if not exists public.work_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  status text check (status is null or status in ('employed', 'selfEmployed', 'jobSeeking', 'studying', 'caring', 'retired')),
  -- { "five": { "direction": "grow", "note": "..." }, ... }, validado por el caso de uso (notas de 120 caracteres como mucho).
  future jsonb not null default '{}' check (jsonb_typeof(future) = 'object' and octet_length(future::text) <= 2000),
  dream_job text check (dream_job is null or char_length(dream_job) <= 40),
  updated_at timestamptz not null default now()
);

alter table public.work_profiles enable row level security;
