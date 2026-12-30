-- SEC-06: «¿Dónde te ves?» (Trabajo) lleva una nota libre por horizonte, y se quedó en claro.
-- La columna pasa a texto para guardarla cifrada entera; la comprobación la hace el servidor.
-- Lo que ya había queda como JSON (el servidor lo lee igual) hasta `npm run encrypt:existing`.
-- Se puede repetir.
alter table public.work_profiles drop constraint if exists work_profiles_future_check;

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'work_profiles' and column_name = 'future' and data_type <> 'text'
  ) then
    alter table public.work_profiles alter column future drop default;
    alter table public.work_profiles alter column future type text using future::text;
  end if;
end $$;

alter table public.work_profiles alter column future set default '{}';
