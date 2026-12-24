-- ADM-04 / ADM-06: las páginas de las categorías creadas también tienen vídeos y podcasts
-- (desde el 22 dic.). Al eliminar una categoría sin uso se borran con ella, como su página.
-- Igual que 0062, con una línea más.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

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
  delete from public.inspiration_videos where category_key = p_catalog_id::text;
  delete from public.categories where catalog_id = p_catalog_id;
  delete from public.category_catalog where id = p_catalog_id;
  return true;
end;
$$;

-- Solo el servidor (service role) puede llamarla.
revoke all on function public.delete_unused_category(uuid, uuid) from public, anon, authenticated;
grant execute on function public.delete_unused_category(uuid, uuid) to service_role;
