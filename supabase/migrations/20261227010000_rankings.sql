-- Rankings internos: mejores puntajes del quiz de reglas (por nivel) y del minijuego "Atrapá el disco".
-- Solo para jugadores con cuenta. Nadie lee ni escribe la tabla directo: se guarda con
-- guardar_puntaje() (que toma el jugador de la sesión y controla los valores) y se lee con ranking().

create table public.puntajes (
  id           bigint generated always as identity primary key,
  jugador_id   bigint not null references public.jugadores(id) on delete cascade,
  juego        text not null check (juego in ('quiz', 'disco')),
  nivel        smallint not null default 0,      -- quiz: 1 a 5 · disco: 0
  puntos       smallint not null check (puntos >= 0),
  total        smallint,                         -- quiz: cantidad de preguntas de la ronda
  creado_en    timestamptz not null default now()
);
create index puntajes_juego_nivel on public.puntajes (juego, nivel, jugador_id, puntos desc);

alter table public.puntajes enable row level security;
revoke all on public.puntajes from anon, authenticated;

-- Guarda un puntaje del jugador que tiene la sesión abierta
create or replace function public.guardar_puntaje(p_juego text, p_nivel int, p_puntos int, p_total int default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_jugador bigint;
begin
  select jugador_id into v_jugador from public.perfiles where id = auth.uid();
  if v_jugador is null then
    raise exception 'Solo jugadores con cuenta pueden guardar puntajes';
  end if;
  if p_juego = 'quiz' then
    if p_nivel not between 1 and 5 or p_total not in (10, 12) or p_puntos not between 0 and p_total then
      raise exception 'Puntaje de quiz inválido';
    end if;
  elsif p_juego = 'disco' then
    -- una partida dura 30 segundos: más de 150 discos no es posible
    if p_puntos not between 0 and 150 then
      raise exception 'Puntaje del minijuego inválido';
    end if;
    p_nivel := 0; p_total := null;
  else
    raise exception 'Juego desconocido';
  end if;
  insert into public.puntajes (jugador_id, juego, nivel, puntos, total)
  values (v_jugador, p_juego, p_nivel, p_puntos, p_total);
end;
$$;

-- Tabla de posiciones: el mejor puntaje de cada jugador (a igual puntaje, gana quien lo logró antes)
create or replace function public.ranking(p_juego text, p_nivel int default 0)
returns table (slug text, nombre text, apodo text, foto text, puntos int, total int, intentos int, logrado timestamptz, yo boolean)
language sql
stable
security definer
set search_path = public
as $$
  with mio as (select jugador_id from public.perfiles where id = auth.uid()),
  mejores as (
    select distinct on (p.jugador_id) p.jugador_id, p.puntos, p.total, p.creado_en,
           count(*) over (partition by p.jugador_id) as intentos
    from public.puntajes p
    where p.juego = p_juego and p.nivel = p_nivel
    order by p.jugador_id, p.puntos desc, p.creado_en asc
  )
  select j.slug, j.nombre, j.apodo, j.foto, m.puntos::int, m.total::int, m.intentos::int, m.creado_en,
         j.id = (select jugador_id from mio)
  from mejores m
  join public.jugadores j on j.id = m.jugador_id
  where exists (select 1 from mio where jugador_id is not null)
  order by m.puntos desc, m.creado_en asc;
$$;

revoke all on function public.guardar_puntaje(text, int, int, int) from public, anon;
revoke all on function public.ranking(text, int) from public, anon;
grant execute on function public.guardar_puntaje(text, int, int, int) to authenticated;
grant execute on function public.ranking(text, int) to authenticated;
