-- Copa Oriental 2026: resultados, subcampeonato y próximo torneo (Ciudad de la Furia, marzo 2027).
-- Se puede aplicar más de una vez sin duplicar nada.

insert into public.partidos (torneo_id, fecha, fase, rival, nuestros, suyos)
select v.* from (values
    ('oriental-2026', '2026-12-04'::date, 'Fase de grupos', 'Embassy', 15, 13),
    ('oriental-2026', '2026-12-04'::date, 'Fase de grupos', 'Mean Machine', 15, 9),
    ('oriental-2026', '2026-12-05'::date, 'Pre-cuartos', 'La Fábrica', 13, 12),
    ('oriental-2026', '2026-12-05'::date, 'Pre-cuartos', 'Fénix', 14, 10),
    ('oriental-2026', '2026-12-06'::date, 'Semifinal', 'Malón', 15, 11),
    ('oriental-2026', '2026-12-06'::date, 'Final', 'Flama', 14, 15)
) as v(torneo_id, fecha, fase, rival, nuestros, suyos)
where not exists (
  select 1 from public.partidos p
  where p.torneo_id = v.torneo_id and p.fecha = v.fecha and p.rival = v.rival
);

update public.torneos set logro = '🏆 Subcampeones' where id = 'oriental-2026';

-- Próximo torneo en la portada (cuenta regresiva)
delete from public.proximos where torneo = 'Copa Oriental 2026';
insert into public.proximos (fecha, torneo, lugar, rival, fechas)
select '2027-03-26 00:00'::timestamp, 'Ciudad de la Furia', 'Argentina', null, '26, 27 y 28 de marzo'
where not exists (select 1 from public.proximos where torneo = 'Ciudad de la Furia');

update public.historia set texto = 'En septiembre de 2026 jugamos nuestro primer torneo oficial, la Copa Primavera en Florida. Ganamos los cinco partidos y nos quedamos con el campeonato 🏆. En diciembre fuimos a la Copa Oriental en Punta del Este: ganamos cinco partidos seguidos, llegamos a la final y la perdimos 15 a 14 contra Flama. Subcampeones en nuestro segundo torneo, y ahora vamos por la Ciudad de la Furia en marzo.'
where orden = 3;
