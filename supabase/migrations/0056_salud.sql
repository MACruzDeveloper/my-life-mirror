-- RF-49: Salud, fase 1. "Tus hábitos" (lo que la persona ya hace bien y lo que
-- quiere cambiar, claves del catálogo habits.json) y "Tu ritual para dormir"
-- (pasos con su hora). Son datos de salud (RGPD art. 9): la app solo los guarda
-- con la categoría Salud activa, que pide el consentimiento. Sin puntuación.
-- Privados: solo los lee el servidor con la service role key (RLS sin
-- políticas), no se envían a la IA ni se comparten. Se borran con la cuenta.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

create table if not exists public.health_habits (
  user_id uuid primary key references auth.users(id) on delete cascade,
  -- Las claves las valida el caso de uso contra el catálogo: aquí, solo un tope.
  doing text[] not null default '{}' check (cardinality(doing) <= 40),
  changing text[] not null default '{}' check (cardinality(changing) <= 40),
  updated_at timestamptz not null default now()
);

alter table public.health_habits enable row level security;

create table if not exists public.sleep_rituals (
  user_id uuid primary key references auth.users(id) on delete cascade,
  -- [{ "time": "22:00", "label": "..." }], validado y ordenado por el caso de uso (máximo 8).
  steps jsonb not null default '[]' check (jsonb_typeof(steps) = 'array' and jsonb_array_length(steps) <= 8),
  updated_at timestamptz not null default now()
);

alter table public.sleep_rituals enable row level security;
