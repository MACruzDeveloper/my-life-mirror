-- RF-51: el diario de decisiones. El título es texto libre y privado de su
-- autor, como el de los eventos (0027): no se envía a la IA, no se comparte y no
-- se analiza (RES-09). Lo demás son respuestas cerradas; sus claves las valida
-- el servidor contra el catálogo (decisions/domain/catalog/). Privadas: solo las
-- lee el servidor con la service role key (RLS sin políticas). Se borran con la
-- cuenta; si se elimina la categoría, la decisión se queda sin ella.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

create table if not exists public.decisions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  decided_on date not null,
  category_id uuid references public.categories(id) on delete set null,
  influences text[] not null default '{}' check (cardinality(influences) <= 30),
  feeling text check (char_length(feeling) <= 40),
  alternatives text check (alternatives in ('yes', 'no', 'notThought')),
  review_on date not null check (review_on > decided_on),
  outcome text check (outcome in ('good', 'mixed', 'bad')),
  would_repeat text check (would_repeat in ('yes', 'no', 'unsure')),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists decisions_user_idx on public.decisions (user_id, decided_on desc);

alter table public.decisions enable row level security;
