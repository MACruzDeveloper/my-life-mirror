-- SEC-06: los datos íntimos se guardan cifrados (docs/user-stories/SEC-06-cifrado-de-datos-intimos.md).
-- Lo cifra el servidor antes de guardar, con una clave que no está en la base (DATA_ENCRYPTION_KEY): aquí
-- solo se pasan esas columnas a texto y se quitan sus comprobaciones (longitudes, listas de valores, rangos),
-- que la base ya no puede leer y que el servidor hace antes de guardar (zod y el dominio).
--
-- Los valores que ya existen quedan como texto legible para el servidor (los números como "7", las listas
-- como JSON) hasta que `npm run encrypt:existing` los cifre. Los contadores de hábitos pasan a tener su
-- propio id: el hábito, cifrado, ya no puede ser parte de la clave.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa, y con DATA_ENCRYPTION_KEY ya en Vercel.
-- Repetible: cada cambio de tipo solo se hace si la columna aún no es de texto.

-- Las comprobaciones sobre lo que ahora va cifrado.
alter table public.assessments drop constraint if exists assessments_score_check;
alter table public.assessments drop constraint if exists assessments_note_check;
alter table public.experiences drop constraint if exists experiences_text_check;
alter table public.decisions drop constraint if exists decisions_title_check;
alter table public.decisions drop constraint if exists decisions_feeling_check;
alter table public.decisions drop constraint if exists decisions_influences_check;
alter table public.events drop constraint if exists events_title_check;
alter table public.important_dates drop constraint if exists important_dates_title_check;
alter table public.favorites drop constraint if exists favorites_name_check;
alter table public.milestones drop constraint if exists milestones_title_check;
alter table public.learning_goals drop constraint if exists learning_goals_title_check;
alter table public.work_profiles drop constraint if exists work_profiles_dream_job_check;
alter table public.finance_entries drop constraint if exists finance_entries_name_check;
alter table public.finance_entries drop constraint if exists finance_entries_amount_cents_check;
alter table public.finance_entries drop constraint if exists finance_entries_monthly_payment_cents_check;
alter table public.finance_entries drop constraint if exists finance_entries_saved_cents_check;
alter table public.relationship_profiles drop constraint if exists relationship_profiles_check;
alter table public.relationship_profiles drop constraint if exists relationship_profiles_status_check;
alter table public.health_habits drop constraint if exists health_habits_doing_check;
alter table public.health_habits drop constraint if exists health_habits_changing_check;
alter table public.sleep_rituals drop constraint if exists sleep_rituals_steps_check;
alter table public.habit_counters drop constraint if exists habit_counters_habit_key_check;
alter table public.habit_counters drop constraint if exists habit_counters_daily_cost_cents_check;
alter table public.habit_counters drop constraint if exists habit_counters_slips_check;
alter table public.profiles drop constraint if exists profiles_gender_check;
alter table public.profiles drop constraint if exists profiles_occupation_check;
alter table public.profiles drop constraint if exists profiles_hobbies_check;

-- Las columnas que no eran de texto pasan a serlo: los números y las fechas, tal cual; las listas y los
-- JSON, como JSON (así los lee el servidor hasta cifrarlos).
do $$
declare
  target record;
begin
  for target in
    select * from (values
      ('assessments', 'score', 'score::text'),
      ('decisions', 'influences', 'to_json(influences)::text'),
      ('finance_entries', 'amount_cents', 'amount_cents::text'),
      ('finance_entries', 'monthly_payment_cents', 'monthly_payment_cents::text'),
      ('finance_entries', 'saved_cents', 'saved_cents::text'),
      ('relationship_profiles', 'since_year', 'since_year::text'),
      ('health_habits', 'doing', 'to_json(doing)::text'),
      ('health_habits', 'changing', 'to_json(changing)::text'),
      ('sleep_rituals', 'steps', 'steps::text'),
      ('habit_counters', 'daily_cost_cents', 'daily_cost_cents::text'),
      ('habit_counters', 'slips', 'to_json(slips)::text'),
      ('profiles', 'birth_date', 'birth_date::text'),
      ('profiles', 'hobbies', 'to_json(hobbies)::text')
    ) as columns_to_change(table_name, column_name, conversion)
  loop
    if exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = target.table_name and column_name = target.column_name and data_type <> 'text'
    ) then
      execute format('alter table public.%I alter column %I drop default', target.table_name, target.column_name);
      execute format('alter table public.%I alter column %I type text using %s', target.table_name, target.column_name, target.conversion);
    end if;
  end loop;
end $$;

-- Las aficiones, vacías por defecto, como antes (ahora, una lista JSON).
alter table public.profiles alter column hobbies set default '[]';

-- Los contadores de hábitos, con su propio id.
alter table public.habit_counters add column if not exists id uuid not null default gen_random_uuid();
do $$
begin
  if exists (
    select 1 from pg_constraint c join pg_attribute a on a.attrelid = c.conrelid and a.attnum = any (c.conkey)
    where c.conname = 'habit_counters_pkey' and a.attname = 'habit_key'
  ) then
    alter table public.habit_counters drop constraint habit_counters_pkey;
    alter table public.habit_counters add constraint habit_counters_pkey primary key (id);
  end if;
end $$;
create index if not exists habit_counters_user_id_idx on public.habit_counters (user_id);
