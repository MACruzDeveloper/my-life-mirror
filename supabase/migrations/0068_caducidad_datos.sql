-- SEC-07: lo antiguo se borra solo (docs/user-stories/SEC-07-caducidad-de-los-datos.md).
-- - profiles.retention_months: cuánto se guardan las notas, experiencias y decisiones
--   (3, 6 o 12 meses; null = «nunca»). Sin cifrar: solo dice cuánto tiempo se guarda.
-- - profiles.retention_grace_until: las cuentas que ya existían reciben el plazo de 12
--   meses, pero nada suyo se borra hasta 30 días después de esta migración.
-- - profiles.last_active_at: la última actividad (entrar o usar la app con la sesión
--   abierta); la apunta el servidor como mucho una vez al día. Con 12 meses sin
--   actividad, el administrador puede borrar la cuenta desde el panel (no se borra sola).
-- - public.expire_data(): el borrado diario, con pg_cron. Busca solo por fechas (que no
--   van cifradas), así que no necesita la clave de cifrado ni una función de Vercel. De
--   las evaluaciones (RF-12, registro que no se edita) solo quita la nota: la puntuación
--   y su evolución se quedan. Las experiencias y las decisiones se borran enteras; una
--   experiencia compartida deja de verse.
--
-- Las funciones solo las puede llamar el servidor (service role) y pg_cron.
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

create extension if not exists pg_cron with schema pg_catalog;

do $$
begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'profiles' and column_name = 'last_active_at') then
    alter table public.profiles
      add column retention_months smallint default 12 check (retention_months in (3, 6, 12)),
      add column retention_grace_until timestamptz,
      add column last_active_at timestamptz not null default now();
    update public.profiles set retention_grace_until = now() + interval '30 days';
    update public.profiles p set last_active_at = coalesce(u.last_sign_in_at, u.created_at, now()) from auth.users u where u.id = p.user_id;
  end if;
end $$;

-- La fecha límite de cada cuenta en un momento dado: lo anterior a `cutoff` ya se habrá borrado.
create or replace function public.retention_cutoffs(p_at timestamptz)
returns table (user_id uuid, cutoff timestamptz, months smallint, grace_until timestamptz)
language sql stable set search_path = '' as $$
  select p.user_id, p_at - make_interval(months => p.retention_months), p.retention_months, p.retention_grace_until
  from public.profiles p
  where p.retention_months is not null and (p.retention_grace_until is null or p.retention_grace_until <= p_at)
$$;

-- El borrado diario. Devuelve cuánto ha borrado (para comprobarlo a mano o en los tests).
create or replace function public.expire_data(p_now timestamptz default now())
returns table (notes integer, experiences integer, decisions integer)
language plpgsql set search_path = '' as $$
declare
  v_notes integer;
  v_experiences integer;
  v_decisions integer;
begin
  update public.assessments a set note = null
  from public.retention_cutoffs(p_now) c
  where a.user_id = c.user_id and a.note is not null and a.recorded_at < c.cutoff;
  get diagnostics v_notes = row_count;

  delete from public.experiences x
  using public.retention_cutoffs(p_now) c
  where x.user_id = c.user_id and x.created_at < c.cutoff;
  get diagnostics v_experiences = row_count;

  -- Una decisión cuenta desde que se revisó; si no se ha revisado, desde que se creó.
  delete from public.decisions d
  using public.retention_cutoffs(p_now) c
  where d.user_id = c.user_id and coalesce(d.reviewed_at, d.created_at) < c.cutoff;
  get diagnostics v_decisions = row_count;

  return query select v_notes, v_experiences, v_decisions;
end;
$$;

-- Lo que se habrá borrado en `p_at` y aún sigue ahí (el aviso de la campana, una semana antes):
-- cuánto de cada cosa, de antes de qué fecha y cuándo se borra lo primero. Sin filas: plazo «nunca».
create or replace function public.expiring_data(p_user uuid, p_at timestamptz)
returns table (notes integer, experiences integer, decisions integer, cutoff timestamptz, first_on timestamptz)
language sql stable set search_path = '' as $$
  with c as (
    select * from public.retention_cutoffs(p_at) where user_id = p_user
  ),
  items as (
    select 'note' as kind, a.recorded_at as at from public.assessments a, c where a.user_id = p_user and a.note is not null and a.recorded_at < c.cutoff
    union all
    select 'experience', x.created_at from public.experiences x, c where x.user_id = p_user and x.created_at < c.cutoff
    union all
    select 'decision', coalesce(d.reviewed_at, d.created_at) from public.decisions d, c where d.user_id = p_user and coalesce(d.reviewed_at, d.created_at) < c.cutoff
  )
  select
    (count(*) filter (where i.kind = 'note'))::integer,
    (count(*) filter (where i.kind = 'experience'))::integer,
    (count(*) filter (where i.kind = 'decision'))::integer,
    c.cutoff,
    greatest(min(i.at) + make_interval(months => c.months), c.grace_until)
  from c left join items i on true
  group by c.cutoff, c.months, c.grace_until
$$;

revoke all on function public.retention_cutoffs(timestamptz) from public, anon, authenticated;
revoke all on function public.expire_data(timestamptz) from public, anon, authenticated;
revoke all on function public.expiring_data(uuid, timestamptz) from public, anon, authenticated;

-- Cada día a las 03:30 UTC. Con el mismo nombre, volver a ejecutarlo solo lo actualiza.
select cron.schedule('sec07-expire-data', '30 3 * * *', 'select public.expire_data()');
