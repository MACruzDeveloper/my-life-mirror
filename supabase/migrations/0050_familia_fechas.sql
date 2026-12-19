-- RF-49: Familia, fase 2. "Fechas importantes": un día que vuelve cada año
-- (cumpleaños, aniversario, un día para recordar a alguien, el de una mascota).
-- Solo día y mes, nunca el año, y un título libre y privado que puede ser de
-- otra persona: lo mínimo. La campana avisa unos días antes.
-- Privado: solo lo lee el servidor con la service role key (RLS sin políticas),
-- no se envía a la IA ni se comparte. Se borra con la cuenta.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

create table if not exists public.important_dates (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 60),
  kind text not null check (kind in ('birthday', 'anniversary', 'remembrance', 'pet', 'other')),
  month smallint not null check (month between 1 and 12),
  -- El caso de uso comprueba que el día exista en ese mes (el 29 de febrero vale).
  day smallint not null check (day between 1 and 31),
  created_at timestamptz not null default now()
);

create index if not exists important_dates_user_id_idx on public.important_dates (user_id);

alter table public.important_dates enable row level security;
