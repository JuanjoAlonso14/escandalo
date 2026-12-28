-- La ficha privada del plantel (cédula, nacimiento, contacto, cobertura, etc.) queda solo para administradores.
-- El resto de las cuentas lee únicamente las columnas que usa el sitio, igual que ya pasa con anon (20261008030000).
-- OJO: una columna nueva en jugadores no se ve en el sitio hasta darle grant select (columna) en su migración.

revoke select on table public.jugadores from authenticated;
grant select (
  id, slug, nombre, apodo, foto, numero, nacionalidad, dato, activo, creado_en, rol,
  cuenta, invitado, caja_desde, caja_exento
) on table public.jugadores to authenticated;

-- La ficha completa la ve solo un admin, desde el panel. La contraseña cifrada no la devuelve nunca.
create or replace function public.ficha_plantel()
returns table (
  id bigint, slug text, nombre text, apodo text, foto text, numero integer, nacionalidad text, dato text,
  activo boolean, creado_en timestamptz, sexo text, cedula text, nacimiento date, reglas text,
  contacto_nombre text, contacto_tel text, cobertura text, socio boolean
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.es_admin() then
    raise exception 'Solo administradores' using errcode = '42501';
  end if;
  return query
    select j.id, j.slug, j.nombre, j.apodo, j.foto, j.numero, j.nacionalidad, j.dato,
           j.activo, j.creado_en, j.sexo, j.cedula, j.nacimiento, j.reglas,
           j.contacto_nombre, j.contacto_tel, j.cobertura, j.socio
    from public.jugadores j
    where not j.invitado
    order by j.nombre;
end;
$$;

revoke all on function public.ficha_plantel() from public, anon;
grant execute on function public.ficha_plantel() to authenticated;
