-- ADM-02: eliminar del todo una categoría creada desde administración, solo si nadie
-- más que quien la borra tiene nada guardado en ella. Las copias vacías que la app crea
-- a cada persona no cuentan. Las estándar (con `key`) no se eliminan nunca.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

-- Cuántas personas usan cada categoría, sin contar a `p_except_user`: la tienen activa,
-- o tienen en ella notas, experiencias, ideas, opciones marcadas, eventos o consentimientos.
create or replace function public.catalog_category_users(p_except_user uuid)
returns table (catalog_id uuid, users integer)
language sql
stable
security invoker
set search_path = public
as $$
  select c.catalog_id, count(distinct c.user_id)::integer
  from public.categories c
  where c.catalog_id is not null
    and c.user_id <> p_except_user
    and (
      c.status = 'active'
      or cardinality(c.experience_tags) > 0
      or cardinality(c.difficulty_tags) > 0
      or exists (select 1 from public.assessments a where a.category_id = c.id)
      or exists (select 1 from public.experiences e where e.category_id = c.id)
      or exists (select 1 from public.recommendations r where r.category_id = c.id)
      or exists (select 1 from public.idea_reactions i where i.category_id = c.id)
      or exists (select 1 from public.events v where v.user_id = c.user_id and c.id = any (v.category_ids))
      or exists (select 1 from public.consentimientos k where k.usuario_id = c.user_id and k.categoria_id = c.id::text)
    )
  group by c.catalog_id;
$$;

-- Comprueba y borra en una sola operación: con las filas bloqueadas, nadie puede activarla
-- ni puntuarla entre medias. Devuelve si la ha borrado.
create or replace function public.delete_unused_category(p_catalog_id uuid, p_user_id uuid)
returns boolean
language plpgsql
security invoker
set search_path = public
as $$
begin
  perform 1 from public.category_catalog where id = p_catalog_id and key is null for update;
  if not found then
    return false;
  end if;
  perform 1 from public.categories c where c.catalog_id = p_catalog_id for update;
  if exists (select 1 from public.catalog_category_users(p_user_id) u where u.catalog_id = p_catalog_id) then
    return false;
  end if;

  -- Lo que no se borra solo al borrar las copias (no tiene clave ajena): aquí solo puede ser de quien la elimina.
  update public.events v set category_ids = array_remove(v.category_ids, c.id)
    from public.categories c where c.catalog_id = p_catalog_id and c.user_id = v.user_id and c.id = any (v.category_ids);
  delete from public.consentimientos k using public.categories c where c.catalog_id = p_catalog_id and k.usuario_id = c.user_id and k.categoria_id = c.id::text;
  delete from public.landing_content where category_key = p_catalog_id::text;
  delete from public.categories where catalog_id = p_catalog_id;
  delete from public.category_catalog where id = p_catalog_id;
  return true;
end;
$$;

-- Solo el servidor (service role) puede llamarlas.
revoke all on function public.catalog_category_users(uuid) from public, anon, authenticated;
revoke all on function public.delete_unused_category(uuid, uuid) from public, anon, authenticated;
grant execute on function public.catalog_category_users(uuid) to service_role;
grant execute on function public.delete_unused_category(uuid, uuid) to service_role;
