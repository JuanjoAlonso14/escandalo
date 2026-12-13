-- Catherine, Guido, Gabriella, Mónica y Arturo dejan de tener cuenta.
-- Sus jugadas trackeadas (Copa Oriental) se conservan: pasan a ser invitados de los torneos que jugaron,
-- como cualquier jugador agregado solo para un torneo. Ya no aparecen en el login, en el plantel
-- del trackeo para sumar a torneos nuevos, ni en asistencia/caja/admin.
-- Se borran sus usuarios de acceso (los perfiles se borran en cascada).

delete from auth.users
where id in (
  select p.id from public.perfiles p
  join public.jugadores j on j.id = p.jugador_id
  where j.slug in ('catherine-calleas', 'guido-giarrusso', 'gabriella-assis', 'monica-solorzano', 'arturo-laffi')
);

update public.jugadores
set cuenta = false, invitado = true
where slug in ('catherine-calleas', 'guido-giarrusso', 'gabriella-assis', 'monica-solorzano', 'arturo-laffi');
