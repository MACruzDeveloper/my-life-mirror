-- RF-49: Pareja, la página completa (fase 1). "Tu situación": sin pareja, con
-- pareja o prefiero no decirlo y, con pareja, el año en que empezasteis (la
-- página propone planes según los años juntos). Nunca el género de la pareja
-- ni la orientación. Pareja es sensible: el servidor solo la guarda con la
-- categoría activa (con el consentimiento). Privado: solo lo lee el servidor
-- con la service role key (RLS sin políticas), no se envía a la IA ni se
-- comparte. Se borra con la cuenta.
--
-- IMPORTANTE: ejecutar ANTES de desplegar la versión que lo usa. Repetible.

create table if not exists public.relationship_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  status text not null check (status in ('single', 'partnered', 'undisclosed')),
  -- Solo con pareja; el caso de uso comprueba que no sea futuro.
  since_year smallint check (since_year is null or (status = 'partnered' and since_year >= 1940)),
  updated_at timestamptz not null default now()
);

alter table public.relationship_profiles enable row level security;

-- "Qué te ayuda" de Pareja: salen "Planes nuevos" y "Rutinas compartidas" (se
-- solapan con "Tiempo de calidad juntos") para dejar sitio a tres que sirven
-- también sin pareja. Se quitan de quien las tuviera marcadas.
update public.categories
set experience_tags = array_remove(array_remove(experience_tags, 'pareja.planesNuevos'), 'pareja.rutinasCompartidas')
where experience_tags && array['pareja.planesNuevos', 'pareja.rutinasCompartidas'];
