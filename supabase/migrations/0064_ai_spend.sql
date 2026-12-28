-- ADM-07: el gasto de la IA en el panel de administración.
-- ai_calls: una fila por llamada real a la API de Anthropic (con el proveedor simulado,
-- ninguna). Sin id de usuario ni nada de lo que se pidió o respondió: para qué era,
-- el modelo, los tokens y el coste estimado con los precios del código.
-- ai_balance_checks: el saldo que el administrador ve en la consola de Anthropic y
-- apunta en el panel; el panel le resta lo gastado desde entonces.
-- Las dos solo las usa el servidor con la service role key (RLS sin políticas).
--
-- Repetible.

create table if not exists public.ai_calls (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  label text not null check (char_length(label) between 1 and 40),
  model text not null check (char_length(model) between 1 and 80),
  input_tokens integer not null check (input_tokens >= 0),
  output_tokens integer not null check (output_tokens >= 0),
  cache_read_tokens integer not null default 0 check (cache_read_tokens >= 0),
  cache_write_tokens integer not null default 0 check (cache_write_tokens >= 0),
  cost_usd numeric(12, 6) not null check (cost_usd >= 0)
);

create index if not exists ai_calls_created_at_idx on public.ai_calls (created_at);

alter table public.ai_calls enable row level security;

create table if not exists public.ai_balance_checks (
  id uuid primary key,
  balance_usd numeric(12, 4) not null check (balance_usd >= 0 and balance_usd <= 10000),
  checked_at timestamptz not null default now()
);

alter table public.ai_balance_checks enable row level security;
