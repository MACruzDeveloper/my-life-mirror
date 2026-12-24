-- RF-49: Finanzas, la página completa. "Tu dinero": ingresos, gastos, lo que se
-- tiene, lo que se debe y los objetivos de ahorro. Solo cantidades (en
-- céntimos) y nombres que escribe la persona; nunca cuentas bancarias. Privado:
-- solo lo lee el servidor con la service role key (RLS sin políticas), no se
-- envía a la IA ni se comparte. Se borra con la cuenta.
--
-- Trae también los vídeos y podcasts de Finanzas.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

create table if not exists public.finance_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('income', 'expense', 'asset', 'debt', 'goal')),
  name text not null check (char_length(name) between 1 and 60),
  amount_cents bigint not null check (amount_cents between 0 and 100000000000),
  period text check (period in ('monthly', 'yearly')),
  monthly_payment_cents bigint check (monthly_payment_cents between 0 and 100000000000),
  saved_cents bigint check (saved_cents between 0 and 100000000000),
  due_on date,
  created_at timestamptz not null default now(),
  -- Cada tipo, solo con sus campos: el periodo en ingresos y gastos (obligatorio),
  -- la cuota en las deudas, lo ahorrado y la fecha en los objetivos.
  constraint finance_entries_fields_check check (
    case kind
      when 'income' then period is not null and monthly_payment_cents is null and saved_cents is null and due_on is null
      when 'expense' then period is not null and monthly_payment_cents is null and saved_cents is null and due_on is null
      when 'debt' then period is null and saved_cents is null and due_on is null
      when 'goal' then period is null and monthly_payment_cents is null
      else period is null and monthly_payment_cents is null and saved_cents is null and due_on is null
    end
  )
);

create index if not exists finance_entries_user_idx on public.finance_entries (user_id, created_at);

alter table public.finance_entries enable row level security;

-- La página enseña primero el más reciente: con segundos distintos para conservar el orden.
insert into public.inspiration_videos (category_key, kind, locale, youtube_id, title, minutes, created_at)
values
  ('economia', 'video', 'es', '8X2bEM6YNds', 'Cómo ahorrar e invertir bien. Natalia de Santiago con Judith Tiral', null, '2026-12-15 10:00:02+00'),
  ('economia', 'video', 'es', 'W4ZGWyl_XZM', 'El secreto para tomar mejores decisiones financieras. Moris Dieck', null, '2026-12-15 10:00:01+00'),
  ('economia', 'video', 'es', '5PAIPVjGMt4', 'Educación financiera para toda la vida. Nicolás González', null, '2026-12-15 10:00:00+00'),
  ('economia', 'video', 'en', 'Ojk3QV5U5Jc', '3 Things I Wish I Knew When I Was Broke. Vivian Tu', null, '2026-12-15 10:00:02+00'),
  ('economia', 'video', 'en', '4w2jR3oCQRY', 'How to make finance beautiful. Anne Johnston', null, '2026-12-15 10:00:01+00'),
  ('economia', 'video', 'en', 'X65jxnKiJpM', 'The emotions behind your money habits. Robert A. Belle', null, '2026-12-15 10:00:00+00'),
  ('economia', 'podcast', 'es', 'PJTj5aQE0SA', 'Cómo gestionar tu dinero con criterio. Pablo Larraga con Pau Gavaldà', 62, '2026-12-15 10:00:02+00'),
  ('economia', 'podcast', 'es', '4Dc9g60SGrE', 'Hábitos de la gente a la que le alcanza el dinero. Lil Olivares', 98, '2026-12-15 10:00:01+00'),
  ('economia', 'podcast', 'es', '8J6dehfnHsM', 'Mejorar tu relación con el dinero. Mariana Padilla', 67, '2026-12-15 10:00:00+00'),
  ('economia', 'podcast', 'en', 'JKoDsRyZUZk', 'What to do every time you get paid. Morgan Housel', 55, '2026-12-15 10:00:02+00'),
  ('economia', 'podcast', 'en', 'Ai4iNmW2A1c', 'Five money habits that can change your life. Mel Robbins', 79, '2026-12-15 10:00:01+00'),
  ('economia', 'podcast', 'en', 'aXbgmRneWYY', 'Rethinking your relationship with money. Nischa Shah', 68, '2026-12-15 10:00:00+00')
on conflict (category_key, locale, youtube_id) do nothing;
