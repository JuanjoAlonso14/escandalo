-- Caja: desde qué mes le corresponde aportar a cada jugador, para saber qué meses le faltan de verdad
-- (los meses antes de que entrara al equipo no se cuentan como deuda). Lo edita un admin desde la caja.
--   caja_desde  = primer mes en que aporta (día 1). null = desde que arranca la caja.
--   caja_exento = no aporta (no se le cuenta ningún mes como deuda).
-- Las ve cualquiera con sesión (la caja es visible para todo el plantel); anon no.

alter table public.jugadores
  add column caja_desde date check (caja_desde is null or extract(day from caja_desde) = 1),
  add column caja_exento boolean not null default false;

-- Valor inicial: el mes de su primer aporte; si nunca aportó, el mes de su primera práctica.
-- Es una estimación: el admin la corrige desde la caja.
update public.jugadores j
set caja_desde = coalesce(
  (select make_date(min(c.anio * 100 + c.mes) / 100, min(c.anio * 100 + c.mes) % 100, 1)
     from public.caja_ingresos c where c.jugador_id = j.id),
  (select date_trunc('month', min(p.fecha))::date
     from public.asistencias a join public.practicas p on p.id = a.practica_id
    where a.jugador_id = j.id and a.presente)
)
where j.activo and j.caja_desde is null;
