-- RF-49: Salud, fase 2. "Días sin": un contador por cada hábito que la persona
-- quiere dejar (clave del catálogo habits.json), desde qué día, lo que gastaba
-- al día (opcional) y los días con recaída (una recaída no pone el contador a
-- cero). Dato de salud: la app solo lo guarda con Salud activa, con
-- consentimiento. Privado: solo lo lee el servidor con la service role key (RLS
-- sin políticas), no se envía a la IA ni se comparte. Se borra con la cuenta.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

create table if not exists public.habit_counters (
  user_id uuid not null references auth.users(id) on delete cascade,
  -- La clave la valida el caso de uso contra el catálogo: aquí, solo un tope.
  habit_key text not null check (char_length(habit_key) <= 40),
  started_on date not null,
  daily_cost_cents integer check (daily_cost_cents is null or daily_cost_cents between 0 and 10000),
  slips date[] not null default '{}' check (cardinality(slips) <= 1000),
  updated_at timestamptz not null default now(),
  primary key (user_id, habit_key)
);

alter table public.habit_counters enable row level security;
