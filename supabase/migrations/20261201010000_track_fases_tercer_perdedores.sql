-- Dos fases más para los partidos del trackeo: tercer y cuarto puesto, y ronda de perdedores.
alter table public.track_partidos drop constraint if exists track_partidos_fase_check;
alter table public.track_partidos add constraint track_partidos_fase_check check (fase in (
  'Grupos', 'Pre-cuartos', 'Cuartos', 'Semifinal', 'Final', 'Amistoso',
  'Tercer y cuarto puesto', 'Ronda de perdedores'
));
