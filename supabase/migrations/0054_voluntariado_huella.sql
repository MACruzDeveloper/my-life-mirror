-- RF-49: Voluntariado, fase 2. "Tu huella": lo que cada persona ya hace por el
-- planeta y lo que quiere empezar (claves del catálogo de hábitos), la letra del
-- certificado energético de su casa y la etiqueta ambiental de su coche. Sin
-- puntuación. Privado: solo lo lee el servidor con la service role key (RLS sin
-- políticas), no se envía a la IA ni se comparte. Se borra con la cuenta.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

create table if not exists public.footprints (
  user_id uuid primary key references auth.users(id) on delete cascade,
  -- Las claves las valida el caso de uso contra el catálogo (habits.json): aquí, solo un tope.
  doing text[] not null default '{}' check (cardinality(doing) <= 40),
  wanted text[] not null default '{}' check (cardinality(wanted) <= 40),
  home_rating text check (home_rating is null or home_rating in ('A', 'B', 'C', 'D', 'E', 'F', 'G', 'unknown')),
  car_label text check (car_label is null or car_label in ('zero', 'eco', 'c', 'b', 'none', 'unknown', 'noCar')),
  updated_at timestamptz not null default now()
);

alter table public.footprints enable row level security;
