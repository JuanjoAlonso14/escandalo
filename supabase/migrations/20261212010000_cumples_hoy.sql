-- Cumpleaños: el sitio público no puede leer jugadores.nacimiento (es dato privado).
-- Esta función solo dice QUIÉN cumple HOY (día de Uruguay), nunca la fecha ni el año.
-- Quien nació un 29 de febrero lo festeja el 28 en los años que no son bisiestos.

create or replace function public.cumples_hoy()
returns text[]
language sql
stable
security definer
set search_path = public
as $$
  with hoy as (select (now() at time zone 'America/Montevideo')::date as d)
  select coalesce(array_agg(j.slug order by j.slug), '{}')
  from public.jugadores j, hoy
  where j.nacimiento is not null
    and not j.invitado
    and (j.activo or j.cuenta)
    and (
      to_char(j.nacimiento, 'MM-DD') = to_char(hoy.d, 'MM-DD')
      or (to_char(j.nacimiento, 'MM-DD') = '02-29'
          and to_char(hoy.d, 'MM-DD') = '02-28'
          and to_char(hoy.d + 1, 'MM-DD') = '03-01')
    );
$$;

revoke all on function public.cumples_hoy() from public;
grant execute on function public.cumples_hoy() to anon, authenticated;
